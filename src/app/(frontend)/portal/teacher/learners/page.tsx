import Link from 'next/link'
import { idOf, requireRole } from '@/lib/portal'
import { Badge, PageTitle, card } from '../../ui'

export const metadata = { title: 'My learners | EduSA Portal' }

export default async function LearnersPage() {
  const { payload, user } = await requireRole('teacher')
  const access = { user, overrideAccess: false } as const

  const [learners, enrolments, submissions] = await Promise.all([
    payload.find({ collection: 'users', where: { role: { equals: 'learner' } }, limit: 300, sort: 'name', depth: 0, ...access }),
    payload.find({ collection: 'enrolments', where: { status: { equals: 'active' } }, limit: 300, depth: 0, ...access }),
    payload.find({ collection: 'submissions', limit: 1000, depth: 0, ...access }),
  ])
  const grade = new Map(enrolments.docs.map((e) => [idOf(e.learner), e.gradeLevel]))
  const stats = new Map<string | undefined, { submitted: number; marked: number }>()
  for (const s of submissions.docs) {
    const key = idOf(s.learner)
    const row = stats.get(key) ?? { submitted: 0, marked: 0 }
    row.submitted += 1
    if (s.status === 'marked') row.marked += 1
    stats.set(key, row)
  }

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/portal/teacher" className="font-bold text-[#142B4A] underline">
          ← Teaching
        </Link>
      </p>
      <PageTitle title="My learners" intro="Learners at your institution and how much work they have handed in." />
      {learners.docs.length === 0 ? (
        <p className={card}>No learners are registered at your institution yet.</p>
      ) : (
        <div className={`${card} overflow-x-auto p-0`}>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Learners and their progress</caption>
            <thead className="bg-[#EAF1F8] text-[#142B4A]">
              <tr>
                <th scope="col" className="px-4 py-3">Learner</th>
                <th scope="col" className="px-4 py-3">Grade</th>
                <th scope="col" className="px-4 py-3">Submitted</th>
                <th scope="col" className="px-4 py-3">Marked</th>
              </tr>
            </thead>
            <tbody>
              {learners.docs.map((l) => {
                const row = stats.get(l.id) ?? { submitted: 0, marked: 0 }
                const waiting = row.submitted - row.marked
                return (
                  <tr key={l.id} className="border-t border-slate-200">
                    <th scope="row" className="px-4 py-3 font-bold text-[#142B4A]">{l.name}</th>
                    <td className="px-4 py-3">{grade.get(l.id) ?? <Badge>Not enrolled</Badge>}</td>
                    <td className="px-4 py-3">{row.submitted}</td>
                    <td className="px-4 py-3">
                      {row.marked}
                      {waiting > 0 ? <span className="ml-2"><Badge tone="gold">{waiting} to mark</Badge></span> : null}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
