import Link from 'next/link'
import { notFound } from 'next/navigation'
import { idOf, requireRole, totalMarks } from '@/lib/portal'
import { submitWork } from '../../../actions'
import { Badge, Notice, PageTitle, card, field, gold, label } from '../../../ui'

export default async function TopicPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string; ok?: string }>
}) {
  const { payload, user } = await requireRole('learner')
  const [{ id }, { error, ok }] = await Promise.all([params, searchParams])
  const access = { user, overrideAccess: false } as const

  const topic = await payload.findByID({ collection: 'topics', id, depth: 1, disableErrors: true, ...access })
  if (!topic) notFound()

  const found = await payload.find({
    collection: 'submissions',
    where: { topic: { equals: id } },
    depth: 0,
    limit: 1,
    ...access,
  })
  const submission = found.docs[0]
  const activities = topic.activities ?? []
  const total = totalMarks(topic)

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/portal/learner" className="font-bold text-[#142B4A] underline">
          ← My learning
        </Link>
      </p>
      <PageTitle title={topic.title} intro={topic.summary ?? undefined} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge tone="gold">{topic.gradeLevel}</Badge>
        {typeof topic.subject === 'object' ? <Badge tone="blue">{topic.subject.name}</Badge> : null}
        {total ? <Badge>{total} marks</Badge> : null}
      </div>
      <Notice error={error} ok={ok} />

      {(topic.lessonSteps ?? []).length ? (
        <section aria-labelledby="lesson" className={`${card} mb-6`}>
          <h2 id="lesson" className="mb-3 text-lg font-extrabold text-[#142B4A]">
            Lesson
          </h2>
          <ol className="grid gap-4">
            {(topic.lessonSteps ?? []).map((step, i) => (
              <li key={step.id ?? i}>
                <h3 className="font-bold text-[#142B4A]">{step.title}</h3>
                <p className="whitespace-pre-line">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <section aria-labelledby="work" className={card}>
        <h2 id="work" className="mb-3 text-lg font-extrabold text-[#142B4A]">
          Activities
        </h2>
        {activities.length === 0 ? (
          <p>This topic has no activities yet.</p>
        ) : submission ? (
          <>
            {submission.status === 'marked' ? (
              <div className="mb-4 rounded-xl bg-emerald-50 p-4">
                <p className="font-extrabold text-emerald-900">
                  Marked: {submission.marks} / {total}
                </p>
                {submission.feedback ? <p className="mt-1 whitespace-pre-line">{submission.feedback}</p> : null}
              </div>
            ) : (
              <p className="mb-4">
                <Badge tone="blue">Submitted</Badge> Your teacher has not marked this yet.
              </p>
            )}
            <ol className="grid gap-4">
              {activities.map((activity, i) => (
                <li key={activity.id ?? i}>
                  <p className="font-bold text-[#142B4A]">
                    {activity.prompt} <span className="text-sm font-normal text-slate-500">({activity.marks} marks)</span>
                  </p>
                  <p className="mt-1 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm">
                    {submission.answers?.find((a) => a.activityIndex === i)?.response ?? 'No answer'}
                  </p>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <form action={submitWork}>
            <input type="hidden" name="topic" value={topic.id} />
            <input type="hidden" name="count" value={activities.length} />
            <ol className="grid gap-5">
              {activities.map((activity, i) => (
                <li key={activity.id ?? i}>
                  <label htmlFor={`answer-${i}`} className={label}>
                    {activity.prompt} <span className="font-normal text-slate-500">({activity.marks} marks)</span>
                  </label>
                  <textarea id={`answer-${i}`} name={`answer-${i}`} rows={4} maxLength={4000} className={field} />
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-slate-600">You can submit once. Check your answers first.</p>
            <button className={`${gold} mt-3`}>Submit my work</button>
          </form>
        )}
      </section>
    </>
  )
}
