# EduSA platform audit

## What is working
- Responsive public website, separate mobile app, Grade R–12 guides, Preschool, Matric Mathematics pilot, Africa Development Academy, AI Lab and 230+ statically generated sports pages.
- Demonstration exercises, lesson steps, sample PDF, source links, athlete pathway planning and teacher/coach drafting interactions.
- Payload Admin and Media are connected. `Approved Materials` now gives administrators a private review workflow for source provenance, rights, educator review and explicit AI-teaching approval.

## Important current limits
- Public login, enrolment, promotion, guardian consent, durable progress, uploads, live classes and notifications are demonstrations only.
- Static curriculum and sports catalogues remain in code. The new approved-materials collection is intentionally private and is not yet used by tutors.
- No generative AI provider, live-video provider, secure learner upload flow or child-data workflow is connected.
- Sport rules and governing bodies need expert verification. The Grade 12 pilot covers one Mathematics topic, not the full NSC curriculum.

## Recommended delivery order
1. Build app-user authentication and verified learner, guardian, teacher and institution roles.
2. Model institutions, enrolments and administrator-approved promotion. Enforce enrolled level on the server.
3. Add curriculum, subjects, topics and lessons as reviewed Payload content; connect public reads with cache invalidation.
4. Populate Approved Materials through the Admin after rights and educator review. Build retrieval and citations before enabling AI teaching.
5. Integrate live class scheduling, consent-aware recording, captions and protected storage.
6. Add owned progress, submissions and marking with restrictive access and audit logs.
7. Run curriculum, accessibility, security, privacy, safeguarding and low-bandwidth pilots before accepting real learner data.
