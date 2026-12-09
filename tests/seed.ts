/**
 * LOCAL DEVELOPMENT ONLY. Creates demo data with known passwords so the portal can be
 * tried out and the browser test can run. Never run this against a real database.
 *
 *   EDUSA_STANDALONE=1 DATABASE_URL=... PAYLOAD_SECRET=... npx tsx tests/seed.ts
 */
import { getPayload } from 'payload'

if (process.env.NODE_ENV === 'production') throw new Error('Refusing to seed demo data in production.')
const config = (await import('../src/payload.config')).default
const payload = await getPayload({ config })
const sys = { overrideAccess: true } as const
export const PASSWORD = 'Demo-Passw0rd!'

const admin = await payload.create({ collection: 'admins', data: { email: 'admin@edusa.test', password: PASSWORD } as never, ...sys })
const school = await payload.create({ collection: 'institutions', data: { name: 'Table Mountain High', province: 'Western Cape', type: 'Secondary school' }, ...sys })
const other = await payload.create({ collection: 'institutions', data: { name: 'Karoo Secondary', province: 'Northern Cape', type: 'Secondary school' }, ...sys })
const user = (name: string, role: string, email: string, institution?: string) =>
  payload.create({ collection: 'users', data: { name, role, email, password: PASSWORD, institution } as never, ...sys })
const thandi = await user('Thandi Mokoena', 'learner', 'thandi@edusa.test', school.id)
const sipho = await user('Sipho Dlamini', 'learner', 'sipho@edusa.test', school.id)
await user('Mrs Naidoo', 'teacher', 'teacher@edusa.test', school.id)
await user('Mr Nel', 'teacher', 'teacher2@edusa.test', other.id)
const mama = await user('Mama Mokoena', 'guardian', 'guardian@edusa.test')

const maths = await payload.create({ collection: 'subjects', data: { name: 'Mathematics' }, ...sys })
await payload.create({ collection: 'subjects', data: { name: 'Life Sciences' }, ...sys })
const topic = (data: object) => payload.create({ collection: 'topics', data: data as never, draft: false, ...sys })
await topic({
  title: 'Functions and graphs', subject: maths.id, gradeLevel: 'Grade 12', _status: 'published',
  summary: 'Linear functions, intercepts and domain.',
  lessonSteps: [{ title: 'What is a function?', body: 'A function gives exactly one output for each input.' }, { title: 'Intercepts', body: 'Set x = 0 for the y-intercept and y = 0 for the x-intercept.' }],
  activities: [{ prompt: 'Sketch y = 2x + 1 and label the intercepts.', marks: 3, answerGuide: 'Intercepts (0, 1) and (-0.5, 0).' }, { prompt: 'State the domain of y = 2x + 1.', marks: 2 }],
})
await topic({ title: 'Algebra basics', subject: maths.id, gradeLevel: 'Grade 8', _status: 'published', summary: 'Grade 8 only.' })
await topic({ title: 'Secret unreleased topic', subject: maths.id, gradeLevel: 'Grade 12', _status: 'draft' })

const enrol = (learner: string, gradeLevel: string) =>
  payload.create({ collection: 'enrolments', data: { learner, institution: school.id, gradeLevel, academicYear: 2026, status: 'active' } as never, user: { ...admin, collection: 'admins' } as never, overrideAccess: false })
await enrol(thandi.id, 'Grade 12')
await enrol(sipho.id, 'Grade 8')
const link = await payload.create({ collection: 'guardian-links', data: { guardian: mama.id, learner: thandi.id, relationship: 'Parent', consentStatus: 'pending' } as never, ...sys })
await payload.update({ collection: 'guardian-links', id: link.id, data: { consentStatus: 'granted' } as never, user: { ...admin, collection: 'admins' } as never, overrideAccess: false })

console.log('seeded')
process.exit(0)
