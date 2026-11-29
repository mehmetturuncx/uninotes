# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: React + Vite + TypeScript + Tailwind CSS in `frontend/` subdirectory (deployed on Vercel), connected to the existing Express v5 + TypeScript + PostgreSQL (Prisma v8 + `pg`) + Redis/BullMQ + Cloudflare R2 + Google Gemini Flash backend (deployed on Render).

## Users

- **Primary — University Students:** Undergraduate students sharing lecture slides, PDF handouts, and photographed handwritten notebooks within an invited study community, searching across shared materials and generating quick exam-prep summaries.
- **Secondary — Vault Administrator (`isAdmin: true`):** The first registered user who bootstraps the vault, generates single or batch single-use invite codes (`POST /admin/invites`) to onboard classmates, and moderates locked or misplaced content when necessary.

## Product Purpose

UniNotes provides an invite-only, shared academic note archive ("shared vault") so study notes do not get buried in chat threads or scattered personal drives. Every uploaded PDF or notebook photo becomes searchable, organized into a shared folder hierarchy, and summarizable on demand. It serves both as a real collaborative study utility and as a complete full-stack engineering showcase.

## Positioning

Unlike generic cloud folders that store opaque files, UniNotes runs an asynchronous hybrid extraction pipeline (`pdf-parse` and `tesseract.js` gated by heuristic quality checks with automatic fallback to Google Gemini Vision for scanned or handwritten pages), indexes extracted text for Turkish-aware typo-tolerant search (`unaccent` + `pg_trgm` word similarity), and caches AI-generated academic summaries in PostgreSQL so subsequent students read summaries instantly at zero API quota cost.

## Operating Context

- **Language:** Turkish UI copy and Turkish-first academic content (with English technical terms common in engineering courses).
- **Entry flow:** No separate marketing landing page; unauthenticated visitors arrive directly at the Login / Invite-Code Registration gate accompanied by concise product context explaining what the vault is.
- **Shared-vault collaboration model:** All authenticated students can browse the entire folder tree, open/preview any document, search across titles and extracted OCR text, move unlocked documents, and request AI summaries. Destructive or protective actions (locking/unlocking, deleting a document) are restricted to the uploader or an Admin.
- **Asynchronous lifecycle:** Uploaded files start as `PENDING`, transition to `PROCESSING` on the Redis/BullMQ worker, and settle as `COMPLETED` or `FAILED` after up to 3 attempts.
- **Hosting reality:** The backend runs on a free Render instance that may sleep after inactivity, introducing a 30–60 second cold-start delay on the first request; the frontend must communicate server wake-up clearly rather than appearing broken or frozen.

## Capabilities and Constraints

- **Authentication & Access:** Single-use 6-character hex invite codes (`/auth/register`), email/password login (`/auth/login`), 1-hour JWT tokens (`Authorization: Bearer <token>`, plus `?token=` query support for inline `/documents/:id/file` browser previews). First registered user receives `isAdmin: true`.
- **Documents:** Upload `application/pdf`, `image/jpeg`, `image/png`, `image/webp` up to 20 MB (`413` over limit), SHA-256 deduplication (`409` on duplicate), proxy file viewing (`/documents/:id/file`), file locking (`PATCH /documents/:id/lock`), folder assignment (`PATCH /documents/:id/folder`), and owner/admin deletion (`DELETE /documents/:id`).
- **Hierarchical Folders:** Infinite-depth folders (`/folders`), cycle-guarded reparenting and renaming (`PATCH /folders/:id`), and atomic Recursive CTE cascade deletion (`DELETE /folders/:id`) that blocks if any descendant document is locked unless an Admin explicitly passes `?force=true`.
- **Search:** Typo- and diacritic-tolerant search (`GET /documents/search?q=`, top 20 ranked results).
- **AI Summarization:** On-demand structured academic bullet summaries (`POST /documents/:id/summarize`) requiring `COMPLETED` status and 20–100,000 characters of extracted text; rate-limited to 5 fresh summaries per user per 10 minutes while cached summaries (`cached: true`) are exempt from quota.
- **Explicit Non-Capabilities:** No public/guest browsing mode, no password-reset or email-verification flow, no per-folder private permissions, and no multi-turn document chat.

## Brand Commitments

- **Product Name:** UniNotes.
- **Open Visual Identity:** No existing logo, palette, or typography constraint is bound yet.

## Evidence on Hand

- Verified backend implementation (`src/`) covered by 132 automated integration and unit tests (`tests/`) and documented in `README.md`.
- **Absences not to fabricate:** No real student headcounts, university endorsements, partner logos, or user testimonials exist and none may be invented in UI copy.

## Product Principles

1. **Fast retrieval over ceremony:** A student looking for a lecture topic before an exam should reach the file, preview it, and read its summary in minimal steps.
2. **Transparent background states:** Asynchronous OCR (`PENDING`, `PROCESSING`, `FAILED`), cached vs. freshly generated AI summaries, rate-limit cooldowns, and backend cold-start wake-ups must always be legible to the user.
3. **Shared ownership with clear guardrails:** Collaborative organization (folders, moving unlocked notes) stays effortless for everyone, while lock states and owner/admin boundaries prevent accidental loss.
4. **Honest academic utility:** Copy and status indicators reflect real system behavior and real vault contents without inflated marketing claims.
