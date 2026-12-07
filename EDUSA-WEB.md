# EduSA Web

- `/` is the default EduSA website. `/web` still opens the website, and `/mobile` serves the unchanged mobile app.
- The web workspace imports the existing classroom and icon components without changing them. Its role previews, enrolment selection, scores and authoring state are kept in browser memory and reset on reload. The learner preview filters to one level; the filter is not a security boundary. Assessment scores do not grant promotion.
- To preview the learner journey, enter the Learner demo with Grade 12, choose Mathematics and a topic, then work through the classroom sections. To preview teacher authoring, enter the Teacher demo, save a topic with a selected video filename and activities, then use the fictional marking centre.
- Only authored demonstration resources are bundled. The official DBE archive is linked, not mirrored.

## Production integration still needed

Use separate Payload app accounts and verified role assignments, with server-side checks on every private read and write. Model institution and curriculum scope, enrolments and approved promotions, subject offerings and topics, content ownership and revisions, submissions, marks and progress as related records. Add protected file storage, consent and guardian linkage, retention and audit policies, recovery and notifications before accepting real learner information. PWA installation and offline synchronisation are not enabled; available public samples can be downloaded directly.
