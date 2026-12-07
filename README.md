# EduSA

One platform for African learning, skills, innovation and sport. Next.js 16, Payload CMS 4 and Tailwind CSS 4, built in Figma Make.

- **Frontend** (`src/app/(frontend)`): public website, Grade R–12 guides, Preschool, Matric Mathematics pilot, Africa Development Academy, AI Lab, sports pages, and the mobile app at `/mobile`. See `EDUSA-WEB.md`.
- **Backend** (`src/collections`, `src/access`): Payload collections for accounts, institutions, enrolment, guardian consent, curriculum and submissions, with role-based access. See `EDUSA-BACKEND.md`.
- **Status and gaps:** `PLATFORM-AUDIT.md`.

## Run

```bash
pnpm install
pnpm dev        # http://localhost:3000 ; Payload Admin at /admin
```

The database, secrets and admin sign-in are provided by Figma Cloud (`@payloadcms/figma`), so the Payload backend runs inside the Figma Make environment. Node 24 is expected (`.mise.toml`). Backend access rules can be tested locally without Figma; see `EDUSA-BACKEND.md`.
