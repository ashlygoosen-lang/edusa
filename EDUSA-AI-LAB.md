# EduSA AI Lab: delivery checklist

## Built
- Web lab at `/academy/ai-lab`, linked from the Academy. Existing mobile app unchanged.
- Three introductory lessons and a low-data, no-account classifier experiment.
- Next.js server action validates a fixed list of example IDs, runs an inspectable classifier, and returns test predictions and scores. No AI provider or credentials required. No learner records are written.

## Needed to complete development
1. **Curriculum:** agree target age bands and outcomes; commission African educators to review activities, examples, localisation and translations. Add lessons on data, bias, uncertainty, responsible generative AI and locally relevant projects; supply captions and transcripts.
2. **Accounts and consent:** decide if guest learning is sufficient or secure learner accounts are necessary. For accounts, design verified guardian consent, school enrolment, educator permissions and consent withdrawal. Review applicable POPIA and local child-protection rules before collecting data.
3. **Payload data model:** add versioned lessons, translations, cohorts, assignments and teacher-owned content. If approved, model learner progress and verified guardian relationships with ownership checks, minimum collection, retention and deletion.
4. **Teacher tools:** lesson authoring, previews, curriculum review, classroom activities and moderated feedback. Plan licensing and protected storage for approved media.
5. **Optional AI provider:** select a child-appropriate provider only if needed; review age terms, data residency and retention. Use server-only credentials, budgets, rate limits, moderation, age-appropriate feedback and escalation. Do not send child identifiers or private school work to providers.
6. **Quality and launch:** test accessibility and low-bandwidth devices; validate model exercises and score interpretation; run authorisation, consent, privacy and abuse tests; pilot with educators and guardians; add aggregate monitoring, incident response and support ownership.
