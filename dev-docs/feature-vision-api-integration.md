# Feature Spec: Google Cloud Vision API Integration

## 1. Objective

Replace scaffold OCR behavior with real Google Cloud Vision API processing for images and PDFs.

## 2. Scope

### In scope

- Image OCR via Vision API for: `.png`, `.jpg`, `.jpeg`, `.webp`, `.tif`, `.tiff`.
- PDF OCR via Vision async batch flow using Google Cloud Storage.
- Return normalized OCR result text to existing queue worker.
- Pass app config from worker to OCR service.

### Out of scope

- UI changes for live per-page PDF progress.
- OCR post-processing (layout/table reconstruction).
- Retry/backoff orchestration.

## 3. Functional Definition

### 3.1 Common behavior

- Input: `filePath`, `config`.
- Unsupported extension => throw explicit error.
- Missing credential config => throw explicit error.
- Empty OCR text => return empty string, not null.

### 3.2 Image OCR

- Use Vision image annotation API.
- Prefer full-text annotation output when available.
- Fallback to concatenated text annotations if full-text field is missing.

### 3.3 PDF OCR

- Require `gcsBucket` in config.
- Upload local PDF to GCS temporary input key.
- Call Vision async batch for `DOCUMENT_TEXT_DETECTION`.
- Read generated JSON result objects from GCS output prefix.
- Aggregate response text in page order.

## 4. Non-Functional Constraints

- Keep Electron security model unchanged.
- Isolate external API calls behind OCR service boundary.
- Keep logic testable with dependency injection and mock clients.

## 5. Completion Criteria

- Worker passes runtime config into OCR service.
- Unit tests cover image path, pdf path, and validation errors.
- Unit/integration-style tests for changed feature areas reach >=85% coverage.
- Lint and format checks pass.

## 6. Test Plan (Pre-implementation)

### Target files

- `src/main/ocr/ocr-service.js`
- `src/main/queue/worker.js`

### Planned tests

1. `isSupported` recognizes valid extensions and rejects others.
2. Image OCR returns `fullTextAnnotation.text` when present.
3. Image OCR falls back to `textAnnotations[].description` when full text is absent.
4. Image OCR throws configuration error without credential path.
5. PDF OCR throws configuration error without `gcsBucket`.
6. PDF OCR uploads input, triggers async annotation, and aggregates output text.
7. Worker passes config to OCR service and returns output metadata.

### Coverage strategy

- Use Node test runner coverage mode.
- Keep branch-focused tests around validation and API response fallback behavior.
