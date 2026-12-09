import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireRole, totalMarks } from '@/lib/portal'
import { markSubmission } from '../../../actions'
import { Badge, Notice, PageTitle, card, field, gold, label } from '../../../ui'

export default async function MarkPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string; ok?: string }>
}) {
  const { payload, user } = await requireRole('teacher')
  const [{ id }, { error, ok }] = await Promise.all([params, searchParams])

  const sub = await payload.findByID({ collection: 'submissions', id, depth: 1, disableErrors: true, user, overrideAccess: false })
  if (!sub || typeof sub.topic !== 'object') notFound()
  const topic = sub.topic
  const learner = typeof sub.learner === 'object' ? sub.learner : null
  const total = totalMarks(topic)

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/portal/teacher" className="font-bold text-[#142B4A] underline">
          ← Work to mark
        </Link>
      </p>
      <PageTitle title={`${learner?.name ?? 'Learner'}: ${topic.title}`} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge tone="gold">{topic.gradeLevel}</Badge>
        <Badge>{total} marks available</Badge>
        {sub.status === 'marked' ? <Badge tone="green">Marked</Badge> : <Badge tone="blue">Needs marking</Badge>}
      </div>
      <Notice error={error} ok={ok} />

      <section aria-labelledby="answers" className={`${card} mb-6`}>
        <h2 id="answers" className="mb-3 text-lg font-extrabold text-[#142B4A]">
          Answers
        </h2>
        <ol className="grid gap-5">
          {(topic.activities ?? []).map((activity, i) => (
            <li key={activity.id ?? i}>
              <p className="font-bold text-[#142B4A]">
                {activity.prompt} <span className="text-sm font-normal text-slate-500">({activity.marks} marks)</span>
              </p>
              <p className="mt-1 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm">
                {sub.answers?.find((a) => a.activityIndex === i)?.response ?? 'No answer'}
              </p>
              {activity.answerGuide ? (
                <p className="mt-1 rounded-lg bg-amber-50 p-3 text-sm">
                  <strong>Marking guide:</strong> {activity.answerGuide}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <form action={markSubmission} className={card}>
        <input type="hidden" name="id" value={sub.id} />
        <h2 className="mb-3 text-lg font-extrabold text-[#142B4A]">Marks and feedback</h2>
        <div className="mb-4 max-w-xs">
          <label htmlFor="marks" className={label}>
            Marks (0 to {total})
          </label>
          <input
            id="marks"
            name="marks"
            type="number"
            min={0}
            max={total}
            step={1}
            required
            defaultValue={sub.marks ?? ''}
            className={field}
          />
        </div>
        <div className="mb-4">
          <label htmlFor="feedback" className={label}>
            Feedback for the learner
          </label>
          <textarea id="feedback" name="feedback" rows={4} maxLength={2000} defaultValue={sub.feedback ?? ''} className={field} />
        </div>
        <button className={gold}>{sub.status === 'marked' ? 'Update marks' : 'Save marks'}</button>
      </form>
    </>
  )
}
