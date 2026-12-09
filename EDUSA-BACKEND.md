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

## Portal (frontend wired to the backend)

| Route | Who | What |
| --- | --- | --- |
| `/curriculum` | Public | Published topics by subject and grade. No drafts, no marking guides. |
| `/portal/login` | Everyone | Email and password sign-in for app accounts. Generic error on failure. |
| `/portal/learner` | Learner | Own enrolment, topics for the grade they are actively enrolled in, results. |
| `/portal/learner/topics/[id]` | Learner | Lesson, activities, one-time submission, marks and feedback. |
| `/portal/teacher` | Teacher | Marking queue for their institution, own draft topics. |
| `/portal/teacher/submissions/[id]` | Teacher | Learner answers, marking guide, marks and feedback. |
| `/portal/teacher/topics/new` | Teacher | Draft a topic for administrator review. |
| `/portal/teacher/learners` | Teacher | Learners at their institution with grade and submitted/marked counts. |
| `/portal/account` | Any signed-in account | Profile details and change password (current password re-checked). |
| `/portal/guardian` | Guardian | Linked learners, enrolment and results while consent is granted; withdraw consent. |

Every screen reads and writes through Payload with access control on and the signed-in user, so the rules in this file apply exactly as tested. Wrong-role visits are redirected. The portal is `noindex`.

`tests/portal.e2e.py` drives these screens in a real browser (18 checks, including the sign-in link on the main site). Locally: start Postgres, run `tests/seed.ts` (demo data, **local only**, known passwords), start `next dev`, then run the script with the app URL. Needs Playwright with Chromium.

Sign-out clears the cookie; the 8-hour token is otherwise stateless, so it is not revoked server-side.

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

- **Older pages still on demonstration data.** The website, Academy, Matric pilot and sports pages keep their built-in content and browser-memory state; only `/curriculum` and `/portal/*` read the backend.  The main site header links to the portal ("Portal sign-in"); its older demo Login is unchanged.
- **Verified onboarding:** identity checks and guardian consent capture (withdrawal exists in the portal; granting is still an administrator action in the CMS).
- **Forgotten-password reset and any email delivery (no email adapter is configured; signed-in password change exists), and an accessibility audit with assistive technology.**
- **Portal features not built:** topic editing after publishing, resubmission, notifications, messaging, progress charts (a simple class list exists).
- **Audit log, retention and deletion policy, rate limiting, notifications, protected file storage, live classes.**
- Institution-level administrators, cohorts and timetables.
- A legal review against POPIA and child-protection rules (see `EDUSA-AI-LAB.md`).
- `payload.config.ts` uses the platform's `buildFigmaConfig`, which needs Figma's environment, so it was not loaded locally. The collections were verified with a plain Payload config.
- `src/payload-types.ts` was regenerated locally and adjusted to string IDs and the platform `Admin` shape. Figma regenerates it on the next dev or build run.
