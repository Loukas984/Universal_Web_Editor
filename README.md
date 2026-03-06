# Universal Web Editor (desktop offline)

Éditeur web desktop autonome : WYSIWYG + drag & drop + CMS local + export **HTML/CSS/JS propre** + preview responsive + publication (ZIP / dossier / Git / FTP/SFTP).

## Démarrage

```bash
npm i
npm run dev
```

## Build & distribution

```bash
npm run dist
```

## Principes d’architecture

- **On n’édite jamais du HTML** : on édite un **IR** (PageSpec) stable.
- Rendu WYSIWYG = rendu React dans un iframe isolé.
- Export = compilation IR -> HTML/CSS/JS statiques + assets + SEO baseline.

## Sécurité Electron

- contextIsolation/sandbox
- IPC strictement typé
- CSP + blocage de navigation non autorisée
- aucun `remote` / aucun `eval`

## Stockage

- Projets dans `userData/projects/<projectId>/`
- Versioning par snapshots (`versions/`)
- Écritures atomiques

Date: 2026-01-27
