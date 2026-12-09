import Link from 'next/link'
import { idOf, requireRole, totalMarks } from '@/lib/portal'
import { Badge, Notice, PageTitle, card, gold, outline } from '../ui'

export const metadata = { title: 'Teaching | EduSA Portal' }

export default async function TeacherHome({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { payload, user } = await requireRole('teacher')
  const { error, ok } = await searchParams
  const access = { user, overrideAccess: false } as const

  const submissions = await payload.find({ collection: 'submissions', depth: 1, limit: 100, sort: '-submittedAt', ...access })
  const queue = [...submissions.docs].sort((a, b) => Number(a.status === 'marked') - Number(b.status === 'marked'))
  const mine = await payload.find({
    collection: 'topics',
    where: { owner: { equals: user.id } },
    depth: 1,
    limit: 50,
    draft: false,
    ...access,
  })

  return (
    <>
      <PageTitle title={`Welcome, ${user.name}`} intro="Mark your learners’ work and draft new topics for review." />
      <Notice error={error} ok={ok} />

      <p className="mb-6">
        <Link href="/portal/teacher/learners" className={outline}>
          View my learners
        </Link>
      </p>

      <section aria-labelledby="queue" className="mb-8">
        <h2 id="queue" className="mb-3 text-lg font-extrabold text-[#142B4A]">
          Work to mark
        </h2>
        {queue.length === 0 ? (
          <p className={card}>No submissions from your institution yet.</p>
        ) : (
          <ul className="grid gap-3">
            {queue.map((s) => {
              const topic = typeof s.topic === 'object' ? s.topic : null
              const learner = typeof s.learner === 'object' ? s.learner : null
              return (
                <li key={s.id} className={`${card} flex flex-wrap items-center gap-3`}>
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold text-[#142B4A]">{learner?.name ?? 'Learner'}</p>
                    <p className="text-sm">
                      {topic?.title ?? 'Topic'} {topic ? `· ${topic.gradeLevel}` : ''}
                    </p>
                  </div>
                  {s.status === 'marked' ? (
                    <Badge tone="green">
                      {s.marks}/{topic ? totalMarks(topic) : '?'}
                    </Badge>
                  ) : (
                    <Badge tone="gold">Needs marking</Badge>
                  )}
                  <Link href={`/portal/teacher/submissions/${s.id}`} className={outline}>
                    {s.status === 'marked' ? 'Review' : 'Mark'}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="drafts">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="drafts" className="text-lg font-extrabold text-[#142B4A]">
            My topics
          </h2>
          <Link href="/portal/teacher/topics/new" className={gold}>
            New draft topic
          </Link>
        </div>
        {mine.docs.length === 0 ? (
          <p className={card}>You have not drafted any topics.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {mine.docs.map((t) => (
              <li key={t.id} className={card}>
                <p className="font-extrabold text-[#142B4A]">{t.title}</p>
                <p className="text-sm">
                  {t.gradeLevel} · {idOf(t.subject) && typeof t.subject === 'object' ? t.subject.name : ''}
                </p>
                <div className="mt-2">
                  <Badge tone={t._status === 'published' ? 'green' : 'gold'}>
                    {t._status === 'published' ? 'Published' : 'Draft, awaiting review'}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
