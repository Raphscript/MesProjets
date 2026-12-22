# Maquettes : étape 2, direction artistique

HTML statique, sans Shopify. Rien n’est publié.

- `accueil.html`, `parfum.html` : **version 2**, à regarder en premier. Une vraie boutique : photos de la fiche Google de la boutique (recadrées par `outils/photos.py`), produits et prix relevés sur ces photos, rayons, filtres, panier latéral, fiche Groseille Freesia. Styles `assets/boutique.css`, script `assets/boutique.js`, morceaux `src/partials/entete-v2.html` et `pied-v2.html`. Les « À COMPLÉTER » sont cachés ; le bouton « Voir ce qui manque » les affiche.
- `index.html` : sommaire de la version 1, les deux directions, les trois accents, les polices, les illustrations, ce qui a été vérifié et ce qu’il faut décider.
- `a-accueil.html`, `a-parfum.html` : direction A « L’herbier » (recommandée).
- `b-accueil.html`, `b-parfum.html` : direction B « Grand format ».
- `apercu/` : les mêmes pages en fichier unique (polices, styles et scripts intégrés), à ouvrir directement ou à envoyer.
- `captures/` : chaque page à 375, 768 et 1440 px de large.

## Sources

- `src/` : pages et morceaux communs (`src/partials/`).
- `assets/` : styles (`base.css` commun, `a.css`, `b.css`), icônes, illustrations, script.
- `fonts/` : Fraunces, Gloock, Instrument Sans, en woff2, avec leur licence SIL OFL 1.1.
- `outils/illustrations.py` : dessine les illustrations et la couronne provisoire.
- `outils/construire.py` : assemble `src/` en pages, et en pages autonomes dans `apercu/`.

```bash
python3 outils/illustrations.py && python3 outils/construire.py
```

La couronne est provisoire : elle sera remplacée par celle du logo, depuis le fichier vectoriel.
