# EduSA backend

Payload collections, roles and access rules for app accounts, enrolment, curriculum and assessment. This implements steps 1–3 and the access-controlled part of step 6 of `PLATFORM-AUDIT.md`.

## Collections

| Group | Collection | Purpose |
| --- | --- | --- |
| People & Access | `users` | App accounts: `learner`, `guardian`, `teacher`. Separate from `admins` (CMS staff). Created by administrators only; no public sign-up. |
| People & Access | `institutions` | Schools and academies. Members read only their own. |
| Curriculum | `subjects` | Public read. |
| Curriculum | `topics` | Grade-level lessons and activities. Public sees **published** only, and never the marking guide. |
| Enrolment | `enrolments` | Learner ↔ institution ↔ grade ↔ year. Administrator-created; grade changes (promotion) are administrator-only. |
| Enrolment | `guardian-links` | Verified guardian ↔ learner links with consent state. |
| Assessment | `submissions` | Learner work and teacher marking. |
| Education Governance | `approved-materials` | Unchanged: private source/rights/review register. |

## Who can do what

- **Administrator (Payload Admin):** everything, including publishing topics, enrolment, promotion, verifying guardians and recording consent.
- **Teacher:** reads learners, enrolments and submissions of their **own institution**; marks their submissions; creates **draft** topics they own (cannot publish, cannot edit once published); sees marking guides.
- **Learner:** reads their own record and enrolment; submits work for **published topics at the grade they are actively enrolled in** (enforced on the server, not in the UI); one submission per topic; cannot set marks, feedback, owner, institution or status.
- **Guardian:** reads a learner's enrolment and submissions only while a **verified link with granted consent** exists. They can withdraw consent, which removes access immediately; they cannot grant it.
- **Anonymous:** reads subjects and published topics only.

Invariants that live in collection hooks (apply to every API caller, not just the UI): role and institution checks on enrolments and links, one open enrolment per learner per year, marks bounded by the topic's total, server-set learner/institution/status on submissions, and marking never alters what the learner wrote. Assessment marks never change a learner's grade.

## Data minimisation

Accounts hold name, email, role and institution only. No dates of birth, phone numbers, identity numbers or addresses. Learner accounts should use institution-issued email addresses.

## Deploying on Railway (standalone mode)

The default config is Figma-managed. For any other host set `EDUSA_STANDALONE=1`; nothing changes on Figma without it.

1. Add a **PostgreSQL** service to the Railway project.
2. On the app service set variables: `EDUSA_STANDALONE=1`, `DATABASE_URL` (reference the Postgres service, e.g. `${{Postgres.DATABASE_URL}}`), `PAYLOAD_SECRET` (32+ random characters, e.g. `openssl rand -hex 32`) and `NEXT_PUBLIC_SITE_URL` (your public URL). Set them before deploying: the build reads them.
3. Generate a public domain (the service is unexposed by default).
4. **Immediately** open `/admin` and create the first administrator. Until one exists, anyone who reaches that page first can claim it.

Tables are created by the committed migration in `src/migrations`, which runs automatically on startup. After changing any collection run `pnpm payload migrate:create <name>` with the variables above and commit the result. Admins sign in with email and password (no Figma SSO in this mode).

**Uploads are not durable here.** Media and Approved Materials files are written to the container disk, which Railway resets on every deploy. Attach a Railway volume or configure object storage (`@payloadcms/plugin-cloud-storage` is installed) before uploading anything you need to keep.

## Tests

`tests/access.int.ts` runs 45 checks of the rules above against a throwaway SQLite database with the real collection definitions, always with `overrideAccess: false` and an explicit user.

```bash
pnpm add -D @payloadcms/db-sqlite tsx   # local only: Figma supplies the real database
PAYLOAD_CONFIG_PATH=tests/payload.local.config.ts npx tsx tests/access.int.ts
```

Do not commit that dev dependency to the Figma-managed project. To run the same suite on Postgres: `EDUSA_STANDALONE=1 DATABASE_URL=... PAYLOAD_SECRET=... npx tsx tests/access.int.ts`. `tests/` is excluded from the app typecheck for this reason.

## Not built yet (do before any real learner data)

- **Frontend wiring.** The website, Academy, Matric pilot and sports pages still use their built-in demonstration data and browser-memory state. Public curriculum pages and learner/teacher/guardian screens should read these collections. Add cached reads with `revalidatePath`/tag hooks on `topics` and `subjects` when you do.
- **App login UI and sessions** for `users` (collection auth is configured with lockout and an 8-hour token; there is no login screen).
- **Verified onboarding:** identity checks, guardian consent capture and a consent-withdrawal screen.
- **Audit log, retention and deletion policy, rate limiting, notifications, protected file storage, live classes.**
- Institution-level administrators, cohorts and timetables.
- A legal review against POPIA and child-protection rules (see `EDUSA-AI-LAB.md`).
- `payload.config.ts` uses the platform's `buildFigmaConfig`, which needs Figma's environment, so it was not loaded locally. The collections were verified with a plain Payload config.
- `src/payload-types.ts` was regenerated locally and adjusted to string IDs and the platform `Admin` shape. Figma regenerates it on the next dev or build run.
