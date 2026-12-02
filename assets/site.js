const byId = (id) => document.getElementById(id);
const catalogueUrl = new URL("../catalogue.json", import.meta.url);
const profileIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const coverPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(avif|webp|png|jpe?g)$/;
const page = {
  filters: byId("genres"),
  grid: byId("profile-grid"),
  card: byId("profile-card"),
  controls: document.querySelector(".catalogue-controls"),
  search: byId("catalogue-search"),
  quickSearch: document.querySelector(".quick-search"),
  count: byId("result-count"),
  notice: byId("notice"),
  noticeText: byId("notice-text"),
  noticeAction: byId("notice-action"),
  missingProfile: byId("missing-profile"),
  dialog: byId("profile-dialog"),
  dialogClose: document.querySelector(".dialog-close"),
  copyStatus: byId("copy-status"),
  copyFallback: byId("copy-fallback"),
};

let profiles = null;
let cards = [];
let selectedGenre = null;
let activeProfile = null;

function isText(value, maxLength) {
  return typeof value === "string" && value.trim() !== "" && value.length <= maxLength
    && !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(value);
}

function isCover(value) {
  return value === undefined || (typeof value === "string" && value.length <= 100 && coverPattern.test(value));
}

function validateCatalogue(data) {
  if (!Array.isArray(data?.profiles) || data.profiles.length > 500) {
    throw new Error("Liste de profils invalide");
  }

  const index = new Map();
  for (const profile of data.profiles) {
    if (!isText(profile?.id, 80) || !profileIdPattern.test(profile.id) || index.has(profile.id)
      || !isText(profile.title, 80) || !isText(profile.genre, 28)
      || !isText(profile.gameVersion, 32) || !isText(profile.architecture, 32)
      || !Number.isSafeInteger(profile.release) || profile.release < 1
      || !isText(profile.description, 420)
      || ![undefined, "version", "build"].includes(profile.versionKind)
      || !isCover(profile.cover) || !isCover(profile.heroImage)) {
      throw new Error("Fiche de profil invalide ou identifiant en double");
    }
    index.set(profile.id, profile);
  }
  if (data.featured != null && !index.has(data.featured)) {
    throw new Error("Profil à la une introuvable");
  }
  return { index, featured: index.get(data.featured) };
}

function putImage(container, file, loading = "eager", priority = "auto") {
  container.replaceChildren();
  if (!file) return;

  const image = new Image();
  image.alt = "";
  image.loading = loading;
  image.decoding = "async";
  image.fetchPriority = priority;
  image.addEventListener("error", () => image.remove(), { once: true });
  image.src = new URL(file, import.meta.url);
  container.append(image);
}

function profileHash(id) {
  return "#profil/" + id;
}

function setFeatured(profile) {
  if (!profile) return;

  byId("hero-label").textContent = "Profil à la une";
  byId("hero-title").textContent = profile.title;
  byId("hero-description").textContent = profile.description;
  putImage(byId("hero-art"), profile.heroImage ?? profile.cover, "eager", "high");
  const link = byId("hero-profile");
  link.href = profileHash(profile.id);
  link.hidden = false;
}

function searchKey(value) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("fr")
    .replaceAll("œ", "oe").replaceAll("æ", "ae").trim();
}

function buildCards() {
  const fragment = document.createDocumentFragment();
  cards = Array.from(profiles.values(), (profile) => {
    const node = page.card.content.firstElementChild.cloneNode(true);
    const link = node.querySelector(".card-link");
    link.href = profileHash(profile.id);
    link.setAttribute("aria-label", "Voir le profil de " + profile.title);
    node.querySelector("h3").textContent = profile.title;
    const art = node.querySelector(".card-art");
    if (profile.cover) {
      const genre = art.firstElementChild;
      putImage(art, profile.cover, "lazy");
      art.append(genre);
    }
    node.querySelector(".card-genre").textContent = profile.genre;
    node.querySelector(".card-version").textContent = (profile.versionKind === "build" ? "Build " : "Jeu ") + profile.gameVersion;
    node.querySelector(".card-revision").textContent = "Révision " + profile.release;
    fragment.append(node);
    const searchable = searchKey([profile.title, profile.genre, profile.gameVersion, profile.architecture, "Android"].join(" "));
    return { node, genre: profile.genre, searchable };
  });
  page.grid.replaceChildren(fragment);
}

function buildFilters() {
  const genres = [...new Set(cards.map(({ genre }) => genre))].sort((a, b) => a.localeCompare(b, "fr"));
  const buttons = [null, ...genres].map((genre) => {
    const button = document.createElement("button");
    button.className = "filter";
    button.type = "button";
    button.textContent = genre ?? "Tous";
    button.setAttribute("aria-pressed", String(genre === selectedGenre));
    button.addEventListener("click", () => {
      page.filters.querySelector("[aria-pressed='true']")?.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-pressed", "true");
      selectedGenre = genre;
      renderResults();
    });
    return button;
  });
  page.filters.replaceChildren(...buttons);
}

function showNotice(message, actionLabel, action) {
  page.noticeText.textContent = message;
  page.notice.hidden = !message;
  page.noticeAction.textContent = actionLabel ?? "";
  page.noticeAction.hidden = !action;
  page.noticeAction.onclick = action ?? null;
}

function clearFilters() {
  selectedGenre = null;
  page.search.value = "";
  buildFilters();
  renderResults();
  page.search.focus();
}

function renderResults() {
  const query = searchKey(page.search.value);
  const terms = query ? query.split(/\s+/) : [];
  let visible = 0;
  for (const { node, genre, searchable } of cards) {
    const matches = (selectedGenre === null || selectedGenre === genre)
      && terms.every((term) => searchable.includes(term));
    node.hidden = !matches;
    if (matches) visible++;
  }
  page.count.textContent = visible === 1 ? "1 profil" : visible + " profils";

  if (!cards.length) {
    showNotice("Le catalogue est vide.");
  } else if (!visible) {
    showNotice("Aucun profil ne correspond à ta recherche.", "Réinitialiser les filtres", clearFilters);
  } else {
    showNotice("");
  }
}

function openProfile(profile) {
  if (activeProfile === profile.id && page.dialog.open) return;

  activeProfile = profile.id;
  byId("dialog-title").textContent = profile.title;
  byId("dialog-genre").textContent = profile.genre;
  byId("dialog-description").textContent = profile.description;
  byId("dialog-version-label").textContent = profile.versionKind === "build" ? "Build du jeu" : "Version du jeu";
  byId("dialog-version").textContent = profile.gameVersion;
  byId("dialog-release").textContent = profile.release;
  byId("dialog-platform").textContent = "Android · " + profile.architecture;
  putImage(byId("dialog-art"), profile.cover ?? profile.heroImage);
  page.copyStatus.textContent = "";
  page.copyFallback.hidden = true;
  if (!page.dialog.open) page.dialog.showModal();
  page.dialog.scrollTop = 0;
}

function syncPage() {
  const hash = window.location.hash;
  const id = hash.startsWith("#profil/") ? hash.slice(8) : null;
  const nav = hash === "#catalogue" || id !== null ? "catalogue" : "accueil";
  for (const link of document.querySelectorAll("[data-nav]")) {
    if (link.dataset.nav === nav) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  if (!profiles) return;

  const profile = profiles.get(id);
  page.missingProfile.hidden = id === null || Boolean(profile);
  page.missingProfile.textContent = page.missingProfile.hidden ? "" : "Ce profil est absent du catalogue.";
  if (profile) {
    openProfile(profile);
  } else if (page.dialog.open) {
    activeProfile = null;
    page.dialog.close();
  }
}

function setSearchEnabled(enabled) {
  page.search.disabled = !enabled;
  page.quickSearch.disabled = !enabled;
}

function focusSearch() {
  if (!page.search.disabled) page.search.focus();
}

async function loadCatalogue(restoreFocus = false) {
  showNotice("Chargement du catalogue…");
  try {
    const response = await fetch(catalogueUrl, { mode: "same-origin", redirect: "error", cache: "no-cache" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const { index, featured } = validateCatalogue(await response.json());
    profiles = index;
    setFeatured(featured);
    buildCards();
    buildFilters();
    page.controls.hidden = false;
    setSearchEnabled(true);
    renderResults();
    syncPage();
    if (restoreFocus && !page.dialog.open) focusSearch();
  } catch (error) {
    console.error("Chargement du catalogue impossible", error);
    showNotice("Impossible de charger le catalogue.", "Réessayer", () => loadCatalogue(true));
    if (restoreFocus) page.noticeAction.focus();
  }
}

page.quickSearch.addEventListener("click", focusSearch);
page.search.addEventListener("input", renderResults);
document.addEventListener("keydown", (event) => {
  const editing = event.target instanceof Element
    && event.target.closest("input, textarea, select, [contenteditable]");
  if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !editing
    && !page.dialog.open && !page.search.disabled) {
    event.preventDefault();
    focusSearch();
  }
});

document.addEventListener("click", (event) => {
  const link = event.target instanceof Element && event.target.closest("a[href^='#profil/']");
  if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey
    || event.shiftKey || event.altKey) return;

  event.preventDefault();
  if (window.location.hash !== link.hash) history.pushState({ catalogueProfile: true }, "", link.hash);
  syncPage();
});

page.dialogClose.addEventListener("click", () => page.dialog.close());
page.dialog.addEventListener("click", (event) => {
  if (event.target !== page.dialog) return;
  const rect = page.dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right
    || event.clientY < rect.top || event.clientY > rect.bottom) page.dialog.close();
});
page.dialog.addEventListener("close", () => {
  if (page.dialog.open || !activeProfile) return;
  const closedHash = profileHash(activeProfile);
  activeProfile = null;
  if (window.location.hash !== closedHash) return;
  if (history.state?.catalogueProfile) {
    history.back();
  } else {
    history.replaceState(null, "", "#catalogue");
    syncPage();
    byId("catalogue").scrollIntoView();
    focusSearch();
  }
});

byId("copy-profile").addEventListener("click", async () => {
  const url = window.location.href;
  try {
    await navigator.clipboard.writeText(url);
    if (!page.dialog.open || window.location.href !== url) return;
    page.copyFallback.hidden = true;
    page.copyStatus.textContent = "Lien copié.";
  } catch {
    if (!page.dialog.open || window.location.href !== url) return;
    page.copyStatus.textContent = "Le lien est prêt à être copié.";
    page.copyFallback.hidden = false;
    const input = page.copyFallback.querySelector("input");
    input.value = url;
    input.focus();
    input.select();
  }
});

window.addEventListener("hashchange", syncPage);
window.addEventListener("popstate", syncPage);
syncPage();
loadCatalogue();
