import Link from 'next/link'
import { getPayloadClient } from '@/lib/payload'
import type { Topic } from '@/payload-types'

export const metadata = {
  title: 'Curriculum | EduSA',
  description: 'Published EduSA topics by subject and grade.',
}
// Always read the live curriculum; publishing a topic should show up immediately.
export const dynamic = 'force-dynamic'

const card = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'

async function loadTopics(): Promise<Topic[] | null> {
  try {
    const payload = await getPayloadClient()
    // No user + access control on: the public only ever gets published topics.
    const result = await payload.find({ collection: 'topics', depth: 1, limit: 300, sort: 'title', overrideAccess: false })
    return result.docs
  } catch (error) {
    console.error('Curriculum could not be loaded', error)
    return null
  }
}

export default async function CurriculumPage() {
  const topics = await loadTopics()
  const groups = new Map<string, Topic[]>()
  for (const topic of topics ?? []) {
    const subject = typeof topic.subject === 'object' ? topic.subject.name : 'Other'
    groups.set(subject, [...(groups.get(subject) ?? []), topic])
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#34445A]">
      <header className="bg-[#142B4A] text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="inline-flex min-h-11 items-center text-lg font-extrabold">
            EduSA
          </Link>
          <Link href="/portal" className="inline-flex min-h-11 items-center rounded-xl bg-[#D5AD55] px-4 text-sm font-extrabold text-[#142B4A]">
            Sign in
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-3xl font-extrabold text-[#142B4A]">Curriculum</h1>
        <p className="mt-1 max-w-2xl text-slate-600">Topics that have been reviewed and published. Sign in to work through them.</p>

        {topics === null ? (
          <p role="alert" className={`${card} mt-6`}>
            The curriculum is temporarily unavailable. Please try again shortly.
          </p>
        ) : topics.length === 0 ? (
          <p className={`${card} mt-6`}>No topics have been published yet.</p>
        ) : (
          [...groups.entries()].map(([subject, items]) => (
            <section key={subject} aria-label={subject} className="mt-8">
              <h2 className="mb-3 text-xl font-extrabold text-[#142B4A]">{subject}</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {items.map((t) => (
                  <li key={t.id} className={card}>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{t.gradeLevel}</p>
                    <h3 className="mt-1 text-lg font-extrabold text-[#142B4A]">{t.title}</h3>
                    {t.summary ? <p className="mt-1 text-sm">{t.summary}</p> : null}
                    {(t.lessonSteps ?? []).length ? (
                      <details className="mt-2 text-sm">
                        <summary className="cursor-pointer font-bold text-[#142B4A]">Lesson outline</summary>
                        <ol className="mt-1 list-decimal pl-5">
                          {(t.lessonSteps ?? []).map((s, i) => (
                            <li key={s.id ?? i}>{s.title}</li>
                          ))}
                        </ol>
                      </details>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </main>
    </div>
  )
}
