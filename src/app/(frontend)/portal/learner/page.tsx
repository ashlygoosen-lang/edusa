import Link from 'next/link'
import { requireRole, idOf, totalMarks } from '@/lib/portal'
import { Badge, Notice, PageTitle, card, outline } from '../ui'

export const metadata = { title: 'My learning | EduSA Portal' }

export default async function LearnerHome({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { payload, user } = await requireRole('learner')
  const { error, ok } = await searchParams
  const access = { user, overrideAccess: false } as const

  const enrolments = await payload.find({ collection: 'enrolments', depth: 1, sort: '-academicYear', ...access })
  const active = enrolments.docs.find((e) => e.status === 'active')
  const topics = active
    ? await payload.find({ collection: 'topics', where: { gradeLevel: { equals: active.gradeLevel } }, depth: 1, limit: 100, sort: 'title', ...access })
    : null
  const submissions = await payload.find({ collection: 'submissions', depth: 0, limit: 200, ...access })
  const byTopic = new Map(submissions.docs.map((s) => [idOf(s.topic), s]))

  return (
    <>
      <PageTitle title={`Hello, ${user.name}`} intro="Your lessons, activities and results." />
      <Notice error={error} ok={ok} />

      <section aria-labelledby="enrol" className={`${card} mb-6`}>
        <h2 id="enrol" className="mb-3 text-lg font-extrabold text-[#142B4A]">
          My enrolment
        </h2>
        {enrolments.docs.length === 0 ? (
          <p>You are not enrolled yet. Your school or EduSA will set this up.</p>
        ) : (
          <ul className="grid gap-2">
            {enrolments.docs.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-2">
                <strong>{e.gradeLevel}</strong> · {e.academicYear} ·{' '}
                {typeof e.institution === 'object' ? e.institution.name : 'Your institution'}
                <Badge tone={e.status === 'active' ? 'green' : e.status === 'pending' ? 'gold' : 'grey'}>{e.status}</Badge>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-sm text-slate-600">Your grade is set by an administrator. Marks do not change it.</p>
      </section>

      <section aria-labelledby="topics">
        <h2 id="topics" className="mb-3 text-lg font-extrabold text-[#142B4A]">
          {active ? `${active.gradeLevel} topics` : 'Topics'}
        </h2>
        {!topics ? (
          <p className={card}>Topics appear here once your enrolment is active.</p>
        ) : topics.docs.length === 0 ? (
          <p className={card}>No topics are published for {active?.gradeLevel} yet.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {topics.docs.map((topic) => {
              const sub = byTopic.get(topic.id)
              return (
                <li key={topic.id} className={card}>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {typeof topic.subject === 'object' ? topic.subject.name : 'Subject'}
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-[#142B4A]">{topic.title}</h3>
                  {topic.summary ? <p className="mt-1 text-sm">{topic.summary}</p> : null}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {sub?.status === 'marked' ? (
                      <Badge tone="green">
                        Marked: {sub.marks}/{totalMarks(topic)}
                      </Badge>
                    ) : sub ? (
                      <Badge tone="blue">Submitted</Badge>
                    ) : (
                      <Badge>Not started</Badge>
                    )}
                    <Link href={`/portal/learner/topics/${topic.id}`} className={`${outline} ml-auto`}>
                      {sub ? 'View' : 'Start'}
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </>
  )
}
