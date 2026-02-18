# gc-vision-ocr

Electron desktop scaffold for image OCR workflows with Google Cloud Vision API.

## Stack

- Electron
- Electron Forge
- Vanilla JavaScript (no React/Vue)
- ESLint + Prettier + Husky + lint-staged

## Quick Start

```bash
npm install
npm start
```

## Build / Package

```bash
npm run package
npm run make
```

- macOS maker: `zip`
- Windows maker: `squirrel`

## Scripts

- `npm start`: run app in development mode via Electron Forge.
- `npm run package`: package app without installer.
- `npm run make`: build distributables via Forge makers.
- `npm run lint`: run ESLint.
- `npm run format:check`: verify Prettier formatting.

## Project Structure

```text
src/
  main/
    main.js
    menu.js
    ipc.js
    config/
      config-store.js
    queue/
      queue-manager.js
      worker.js
    ocr/
      ocr-service.js
    file/
      file-lifecycle.js
  preload/
    index.js
  renderer/
    index.html
    app.js
    styles.css
```

## Notes

- OCR integration currently uses Google Cloud Vision image annotation flow.
- Current version supports image files only (`png`, `jpg`, `jpeg`, `webp`, `tif`, `tiff`).
- PDF handling is intentionally deferred to a later version.
