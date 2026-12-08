/**
 * Integration tests for roles, access and invariants, run against a throwaway
 * SQLite database with the real collection definitions.
 *
 *   PAYLOAD_CONFIG_PATH=tests/payload.local.config.ts npx tsx tests/access.int.ts
 *
 * Against Postgres (the Railway configuration):
 *   EDUSA_STANDALONE=1 DATABASE_URL=postgres://... PAYLOAD_SECRET=<32+ chars> npx tsx tests/access.int.ts
 *
 * Every call uses overrideAccess:false with an explicit user, exactly as
 * user-facing code must, so these tests exercise the real access rules.
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload } from 'payload'

const dirname = path.dirname(fileURLToPath(import.meta.url))
// EDUSA_STANDALONE=1 (with DATABASE_URL, PAYLOAD_SECRET) tests the real standalone Postgres config;
// otherwise a throwaway SQLite database is used.
const standalone = process.env.EDUSA_STANDALONE === '1'
if (!standalone) {
  fs.rmSync(path.join(dirname, '.tmp'), { recursive: true, force: true })
  fs.mkdirSync(path.join(dirname, '.tmp'), { recursive: true })
}
const config = standalone ? (await import('../src/payload.config')).default : (await import('./payload.local.config')).default

let passed = 0
let failed = 0
const check = async (name: string, fn: () => Promise<boolean | void>) => {
  try {
    const ok = (await fn()) !== false
    ok ? passed++ : failed++
    console.log(`${ok ? '  ok ' : 'FAIL '} ${name}`)
  } catch (error) {
    failed++
    console.log(`FAIL  ${name}\n       ${(error as Error).message}`)
  }
}
/** Passes only if the operation is rejected. */
const denied = async (name: string, fn: () => Promise<unknown>) =>
  check(name, async () => {
    try {
      await fn()
    } catch {
      return true
    }
    return false
  })

/** Passes if a read is refused outright or returns nothing: either way no data leaks. */
const sees = async (fn: () => Promise<{ totalDocs: number }>) => {
  try {
    return (await fn()).totalDocs
  } catch {
    return 0
  }
}

const payload = await getPayload({ config })
const asUser = (user: any, collection = 'users') => ({ ...user, collection })
const sys = { overrideAccess: true } as const

// ---------- fixtures (created as the platform would: by an administrator) ----------
const admin = await payload.create({ collection: 'admins', data: { email: 'admin@edusa.test', password: 'Passw0rd!x' } as any, ...sys })
const A = asUser(admin, 'admins')
const schoolA = await payload.create({ collection: 'institutions', data: { name: 'Table Mountain High', province: 'Western Cape', type: 'Secondary school' }, ...sys })
const schoolB = await payload.create({ collection: 'institutions', data: { name: 'Karoo Secondary', province: 'Northern Cape', type: 'Secondary school' }, ...sys })
const mk = (name: string, role: string, institution?: any) =>
  payload.create({ collection: 'users', data: { name, role, email: `${name.toLowerCase().replace(/\W/g, '')}@edusa.test`, password: 'Passw0rd!x', institution: institution?.id } as any, user: A, overrideAccess: false })
const thandi = await mk('Thandi', 'learner', schoolA)
const sipho = await mk('Sipho', 'learner', schoolA)
const mrsDlamini = await mk('Mrs Dlamini', 'teacher', schoolA)
const mrNel = await mk('Mr Nel', 'teacher', schoolB)
const mama = await mk('Mama Thandi', 'guardian')
const T = asUser(thandi), S = asUser(sipho), TA = asUser(mrsDlamini), TB = asUser(mrNel), G = asUser(mama)

const maths = await payload.create({ collection: 'subjects', data: { name: 'Mathematics' }, ...sys })
const topic12 = await payload.create({
  collection: 'topics',
  data: {
    title: 'Functions and graphs', subject: maths.id, gradeLevel: 'Grade 12', _status: 'published',
    activities: [{ prompt: 'Sketch y = 2x + 1', marks: 3, answerGuide: 'Intercepts at (0,1) and (-0.5,0)' }, { prompt: 'State the domain', marks: 2 }],
  } as any,
  ...sys,
})
const topic8 = await payload.create({ collection: 'topics', data: { title: 'Algebra basics', subject: maths.id, gradeLevel: 'Grade 8', _status: 'published' } as any, ...sys })
const draftTopic = await payload.create({ collection: 'topics', data: { title: 'Unreleased', subject: maths.id, gradeLevel: 'Grade 12', _status: 'draft' } as any, ...sys })

// ---------- accounts ----------
console.log('\nAccounts')
await denied('anonymous cannot create an account', () => payload.create({ collection: 'users', data: { name: 'x', role: 'teacher', email: 'x@x.test', password: 'Passw0rd!x', institution: schoolA.id } as any, overrideAccess: false }))
await denied('a learner cannot create an account', () => payload.create({ collection: 'users', data: { name: 'x', role: 'teacher', email: 'y@x.test', password: 'Passw0rd!x', institution: schoolA.id } as any, user: T, overrideAccess: false }))
await check('learner cannot promote themselves to teacher', async () => {
  await payload.update({ collection: 'users', id: thandi.id, data: { role: 'teacher' } as any, user: T, overrideAccess: false }).catch(() => null)
  return (await payload.findByID({ collection: 'users', id: thandi.id, depth: 0, ...sys })).role === 'learner'
})
await check('learner cannot move themselves to another institution', async () => {
  await payload.update({ collection: 'users', id: thandi.id, data: { institution: schoolB.id } as any, user: T, overrideAccess: false }).catch(() => null)
  return String((await payload.findByID({ collection: 'users', id: thandi.id, depth: 0, ...sys })).institution) === String(schoolA.id)
})
await check('learner cannot read a classmate', async () => (await payload.find({ collection: 'users', user: T, overrideAccess: false })).docs.map((d) => d.id).join() === String(thandi.id))
await check('teacher sees learners of own institution only', async () => {
  const ids = (await payload.find({ collection: 'users', user: TA, overrideAccess: false, limit: 50 })).docs.map((d) => String(d.id))
  return ids.includes(String(thandi.id)) && ids.includes(String(sipho.id)) && !ids.includes(String(mrNel.id))
})
await denied('learner without an institution is rejected', () => mk('Orphan', 'learner'))

// ---------- curriculum ----------
console.log('\nCurriculum')
await check('public sees published topics only', async () => (await payload.find({ collection: 'topics', overrideAccess: false })).docs.every((d) => d._status === 'published'))
await check('public cannot see the marking guide', async () => {
  const doc = (await payload.find({ collection: 'topics', where: { id: { equals: topic12.id } }, overrideAccess: false })).docs[0]
  return doc.activities?.every((a: any) => a.answerGuide === undefined)
})
await check('teacher can see the marking guide', async () => {
  const doc = (await payload.find({ collection: 'topics', where: { id: { equals: topic12.id } }, user: TA, overrideAccess: false })).docs[0]
  return doc.activities?.[0]?.answerGuide?.includes('Intercepts')
})
await check('teacher draft is owned by teacher and forced to draft', async () => {
  const t = await payload.create({ collection: 'topics', data: { title: 'Teacher draft', subject: maths.id, gradeLevel: 'Grade 12', owner: mrNel.id } as any, user: TA, overrideAccess: false })
  return t._status === 'draft' && String(typeof t.owner === 'object' ? (t.owner as any).id : t.owner) === String(mrsDlamini.id)
})
await denied('teacher cannot publish', () => payload.create({ collection: 'topics', data: { title: 'Sneaky', subject: maths.id, gradeLevel: 'Grade 12', _status: 'published' } as any, user: TA, overrideAccess: false }))
await denied('teacher cannot edit a published topic', () => payload.update({ collection: 'topics', id: topic12.id, data: { title: 'Hacked' }, user: TA, overrideAccess: false }))
await denied('learner cannot create a topic', () => payload.create({ collection: 'topics', data: { title: 'x', subject: maths.id, gradeLevel: 'Grade 12' } as any, user: T, overrideAccess: false }))

// ---------- enrolment ----------
console.log('\nEnrolment')
const enrol = (learner: any, institution: any, gradeLevel: string, status = 'active', academicYear = 2026) =>
  payload.create({ collection: 'enrolments', data: { learner: learner.id, institution: institution.id, gradeLevel, academicYear, status } as any, user: A, overrideAccess: false })
const enrolThandi = await enrol(thandi, schoolA, 'Grade 12')
await enrol(sipho, schoolA, 'Grade 8')
await check('administrator approval is stamped', async () => !!(enrolThandi as any).approvedAt)
await denied('learner cannot create an enrolment', () => payload.create({ collection: 'enrolments', data: { learner: thandi.id, institution: schoolA.id, gradeLevel: 'Grade 12', academicYear: 2027, status: 'active' } as any, user: T, overrideAccess: false }))
await denied('learner cannot promote themselves', () => payload.update({ collection: 'enrolments', id: enrolThandi.id, data: { gradeLevel: 'Grade 12' } as any, user: T, overrideAccess: false }))
await denied('teacher cannot change a learner’s grade', () => payload.update({ collection: 'enrolments', id: enrolThandi.id, data: { gradeLevel: 'Grade 11' } as any, user: TA, overrideAccess: false }))
await denied('second open enrolment in the same year is rejected', () => enrol(thandi, schoolA, 'Grade 11'))
await denied('enrolment at the wrong institution is rejected', () => enrol(sipho, schoolB, 'Grade 8', 'active', 2027))
await denied('a teacher cannot be enrolled as a learner', () => enrol(mrsDlamini, schoolA, 'Grade 8'))
await check('teacher at another school sees no enrolments', async () => (await payload.find({ collection: 'enrolments', user: TB, overrideAccess: false })).totalDocs === 0)
await check('learner sees only own enrolment', async () => (await payload.find({ collection: 'enrolments', user: S, overrideAccess: false })).docs.every((d) => String((d.learner as any)?.id ?? d.learner) === String(sipho.id)))

// ---------- guardian consent ----------
console.log('\nGuardian consent')
const link = await payload.create({ collection: 'guardian-links', data: { guardian: mama.id, learner: thandi.id, relationship: 'Parent' } as any, user: A, overrideAccess: false })
await denied('guardian cannot create their own link', () => payload.create({ collection: 'guardian-links', data: { guardian: mama.id, learner: sipho.id, relationship: 'Parent' } as any, user: G, overrideAccess: false }))
await denied('a learner cannot be set as the guardian', () => payload.create({ collection: 'guardian-links', data: { guardian: sipho.id, learner: thandi.id, relationship: 'Parent' } as any, user: A, overrideAccess: false }))
await denied('duplicate link is rejected', () => payload.create({ collection: 'guardian-links', data: { guardian: mama.id, learner: thandi.id, relationship: 'Parent' } as any, user: A, overrideAccess: false }))
await check('pending consent: guardian cannot read the learner’s enrolment', async () => (await sees(() => payload.find({ collection: 'enrolments', user: G, overrideAccess: false }))) === 0)
await denied('guardian cannot grant consent to themselves', () => payload.update({ collection: 'guardian-links', id: link.id, data: { consentStatus: 'granted' } as any, user: G, overrideAccess: false }))
await payload.update({ collection: 'guardian-links', id: link.id, data: { consentStatus: 'granted' } as any, user: A, overrideAccess: false })
await check('granted consent stamps verifier', async () => !!(await payload.findByID({ collection: 'guardian-links', id: link.id, depth: 0, ...sys }) as any).verifiedAt)
await check('granted consent: guardian reads only own child’s enrolment', async () => {
  const docs = (await payload.find({ collection: 'enrolments', user: G, overrideAccess: false })).docs
  return docs.length === 1 && String((docs[0].learner as any)?.id ?? docs[0].learner) === String(thandi.id)
})

// ---------- submissions & marking ----------
console.log('\nSubmissions and marking')
const submit = (user: any, topic: any, extra: object = {}) =>
  payload.create({ collection: 'submissions', data: { topic: topic.id, answers: [{ activityIndex: 0, response: 'A straight line' }], ...extra } as any, user, overrideAccess: false })
await denied('learner cannot submit at a grade they are not enrolled for', () => submit(T, topic8))
await denied('learner cannot submit an unpublished topic', () => submit(T, draftTopic))
await denied('teacher cannot submit work', () => submit(TA, topic12))
const sub = await submit(T, topic12, { learner: sipho.id, marks: 5, feedback: 'self-marked', status: 'marked', institution: schoolB.id })
await check('server owns learner, status, institution; client marks are ignored', async () => {
  const d: any = await payload.findByID({ collection: 'submissions', id: sub.id, depth: 0, ...sys })
  return String(d.learner) === String(thandi.id) && d.status === 'submitted' && !d.marks && !d.feedback && String(d.institution) === String(schoolA.id) && !!d.submittedAt
})
await denied('duplicate submission is rejected', () => submit(T, topic12))
await check('classmate cannot read it', async () => (await payload.find({ collection: 'submissions', user: S, overrideAccess: false })).totalDocs === 0)
await check('teacher at another school cannot read it', async () => (await payload.find({ collection: 'submissions', user: TB, overrideAccess: false })).totalDocs === 0)
await check('consented guardian can read it', async () => (await payload.find({ collection: 'submissions', user: G, overrideAccess: false })).totalDocs === 1)
await denied('learner cannot mark own work', () => payload.update({ collection: 'submissions', id: sub.id, data: { marks: 5 }, user: T, overrideAccess: false }))
await denied('teacher at another school cannot mark it', () => payload.update({ collection: 'submissions', id: sub.id, data: { marks: 5 }, user: TB, overrideAccess: false }))
await denied('marks above the topic total are rejected', () => payload.update({ collection: 'submissions', id: sub.id, data: { marks: 6 }, user: TA, overrideAccess: false }))
await check('own-school teacher marks it; learner answers untouched', async () => {
  await payload.update({ collection: 'submissions', id: sub.id, data: { marks: 4, feedback: 'Good intercepts', answers: [{ activityIndex: 0, response: 'tampered' }], learner: sipho.id } as any, user: TA, overrideAccess: false })
  const d: any = await payload.findByID({ collection: 'submissions', id: sub.id, depth: 0, ...sys })
  return d.marks === 4 && d.status === 'marked' && d.feedback === 'Good intercepts' && d.answers[0].response === 'A straight line' && String(d.learner) === String(thandi.id) && String(d.markedBy) === String(mrsDlamini.id)
})
await check('marks alone do not promote the learner', async () => (await payload.findByID({ collection: 'enrolments', id: enrolThandi.id, depth: 0, ...sys })).gradeLevel === 'Grade 12')

// ---------- consent withdrawal ----------
console.log('\nConsent withdrawal')
await check('guardian can withdraw consent', async () => {
  await payload.update({ collection: 'guardian-links', id: link.id, data: { consentStatus: 'withdrawn', relationship: 'Caregiver', learner: sipho.id } as any, user: G, overrideAccess: false })
  const d: any = await payload.findByID({ collection: 'guardian-links', id: link.id, depth: 0, ...sys })
  return d.consentStatus === 'withdrawn' && d.relationship === 'Parent' && String(d.learner) === String(thandi.id) && !!d.consentWithdrawnAt
})
await check('withdrawal removes guardian access immediately', async () =>
  (await sees(() => payload.find({ collection: 'submissions', user: G, overrideAccess: false }))) === 0 &&
  (await sees(() => payload.find({ collection: 'enrolments', user: G, overrideAccess: false }))) === 0)

console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
