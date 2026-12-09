import Link from 'next/link'
import { gradeLevels } from '@/collections/shared'
import { requireRole } from '@/lib/portal'
import { createDraftTopic } from '../../../actions'
import { Notice, PageTitle, card, field, gold, label } from '../../../ui'

export const metadata = { title: 'New draft topic | EduSA Portal' }

export default async function NewTopic({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { payload, user } = await requireRole('teacher')
  const { error } = await searchParams
  const subjects = await payload.find({ collection: 'subjects', limit: 100, sort: 'name', user, overrideAccess: false })

  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/portal/teacher" className="font-bold text-[#142B4A] underline">
          ← Back
        </Link>
      </p>
      <PageTitle
        title="New draft topic"
        intro="Drafts are private to you. An administrator reviews and publishes them. You cannot edit a topic after it is published."
      />
      <form action={createDraftTopic} className={`${card} grid max-w-2xl gap-4`}>
        <Notice error={error} />
        <div>
          <label htmlFor="title" className={label}>
            Title
          </label>
          <input id="title" name="title" required maxLength={120} className={field} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="subject" className={label}>
              Subject
            </label>
            <select id="subject" name="subject" required className={field} defaultValue="">
              <option value="" disabled>
                Choose a subject
              </option>
              {subjects.docs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="gradeLevel" className={label}>
              Grade
            </label>
            <select id="gradeLevel" name="gradeLevel" required className={field} defaultValue="">
              <option value="" disabled>
                Choose a grade
              </option>
              {gradeLevels.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="summary" className={label}>
            Summary
          </label>
          <textarea id="summary" name="summary" rows={2} maxLength={500} className={field} />
        </div>
        <div>
          <label htmlFor="lesson" className={label}>
            Lesson
          </label>
          <textarea id="lesson" name="lesson" rows={6} maxLength={4000} className={field} />
        </div>
        <div>
          <label htmlFor="activities" className={label}>
            Activities
          </label>
          <textarea id="activities" name="activities" rows={5} className={field} aria-describedby="activities-help" />
          <p id="activities-help" className="mt-1 text-sm text-slate-600">
            One per line: <code>question | marks | marking guide (optional)</code>
          </p>
        </div>
        <button className={`${gold} justify-self-start`}>Save draft</button>
      </form>
    </>
  )
}
