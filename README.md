# RealCrack · Catalogue de profils Android

Site statique en français, prêt pour GitHub Pages. Il affiche la version du jeu, la révision du profil et l’architecture Android. Les quatre premières fiches reprennent les métadonnées du registre local relevées le 2 décembre 2026. La révision indique la valeur référencée dans le registre. La disponibilité d’un fichier et les essais en jeu sont à vérifier séparément.

## Ajouter un jeu

Ouvre `catalogue.json` dans le dépôt GitHub et clique sur le crayon pour modifier le fichier. Ajoute une fiche à la liste `profiles`, puis enregistre la modification. Les fiches s’affichent dans l’ordre du fichier et les filtres reprennent leurs genres.

```json
{
  "id": "mon-jeu",
  "title": "Mon jeu",
  "genre": "Aventure",
  "gameVersion": "1.2.3",
  "release": 1,
  "architecture": "ARM64",
  "description": "Une description publique du jeu.",
  "cover": "mon-jeu.webp"
}
```

- `id` doit être unique, en minuscules ASCII avec des chiffres et des tirets. Garde-le stable pour conserver les liens déjà partagés.
- `gameVersion` est une chaîne. Ajoute `"versionKind": "build"` si tu renseignes un numéro de build. `release` est un entier positif.
- `cover` est facultatif. Dépose l’image dans `assets/`. Le nom utilise des minuscules ASCII, des chiffres et des tirets. Formats acceptés : WebP, AVIF, JPEG et PNG.
- `featured` sélectionne une fiche par son `id`. Mets `null` pour afficher l’introduction du catalogue. La fiche peut fournir `heroImage` pour utiliser une illustration panoramique locale.
- Le catalogue accepte jusqu’à 500 fiches. Le titre peut compter 80 caractères, le genre 28, la version et l’architecture 32 chacun, et la description 420.

## Aperçu local

Dans le dossier du site, avec Python installé :

```powershell
py -m http.server 8765 --bind 127.0.0.1
```

Ouvre ensuite [la page locale](http://127.0.0.1:8765/). Le navigateur charge les fiches par HTTP.

## Héberger sur GitHub Pages

1. Place le contenu de ce dossier dans un dépôt GitHub dédié, à la racine de la branche `main`. Conserve `.nojekyll`.
2. Dans **Settings → Pages**, sélectionne **Deploy from a branch**, puis **main** et **/(root)**.
3. Après le premier déploiement, ouvre l’adresse affichée par GitHub et vérifie que **Enforce HTTPS** est actif.

Le site fonctionne aussi sous une URL de projet comme `https://<compte>.github.io/<depot>/`. GitHub Pages publie les fichiers tels quels. Le dépôt du site doit contenir uniquement les fichiers du catalogue et ses ressources publiques. [Guide GitHub Pages](https://docs.github.com/fr/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). [HTTPS sur GitHub Pages](https://docs.github.com/fr/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

## Sécurité du site

Le site utilise des fichiers statiques, une politique CSP limitée à sa propre origine et un rendu du catalogue en texte. Les images et la police sont locales. Chaque image de fiche est résolue à partir d’un nom de fichier validé. Les droits de modification du catalogue sont ceux du dépôt GitHub. Les fichiers envoyés à Pages sont destinés à être lus depuis le Web.

## Visuels

Les illustrations de jeu sont des créations originales réalisées avec ImageGen intégré. La police Barlow Condensed est fournie localement sous licence SIL Open Font License.

<details>
<summary>Prompts des illustrations</summary>

**Image principale.** Wide cinematic premium video game catalogue website hero, original editorial key art. Set in a monumental dark ancient mountain temple, circular masonry arch silhouettes and thick stone columns receding into the black, with a lone grounded masked martial artist in a charcoal woven robe standing right of center, body turned in three quarters to the left, faint copper sparks and a strong burnt amber sun ring behind the head and shoulders, dark atmospheric dust, amber rim lighting, textured blacks. Composition: panoramic landscape 2.5:1 intended to crop at desktop, left 47% is near-black negative space, keep fighter and ring inside right two-thirds of image, focus at x 71%, keep face and torso comfortably in middle vertical 60%. Quiet, elegant editorial art direction, photorealistic textures, cinematic still, coherent ochre tone, strongly contrasted, sophisticated. Original unbranded character and setting, no lettering, logo, watermarks or interface elements.

**Illustrations des fiches.** A single wide 3:1 contact sheet of three distinct premium cinematic gaming key-art compositions intended to be split evenly in thirds into three unrelated catalogue card images. EXACTLY three edge-to-edge equal-width panels, no gaps, no borders, with straight divisions at 33.333% and 66.667%, each composition confined to its own panel. Left panel: dark original tactical shooter concept, black-uniform helmeted silhouette back to camera in a rain-lit warehouse, muted yellow-green spotlights, distant floodlights and dark olive smoke. Center panel: original dark-fantasy RPG concept, lone hooded adventurer silhouetted among ancient ruins, deep teal mist, pale green ghostly light, realistic materials. Right panel: original post-apocalyptic exploration concept, a masked survivor with orange scarf in a broken city tunnel, oxidized red and orange industrial lights. Strong dimensional lighting and rich detail in each panel, photorealistic concept art. Any gear is purely fictional with no legible labels, no logos, no text, no typography, no watermark, no frame. Keep the individual subjects near the middle of each panel, aligned horizontally around the same height.

</details>
