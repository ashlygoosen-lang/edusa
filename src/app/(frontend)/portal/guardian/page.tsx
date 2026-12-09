import { idOf, requireRole, totalMarks } from '@/lib/portal'
import { withdrawConsent } from '../actions'
import { Badge, Notice, PageTitle, card, outline } from '../ui'

export const metadata = { title: 'My learners | EduSA Portal' }

export default async function GuardianHome({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { payload, user } = await requireRole('guardian')
  const { error, ok } = await searchParams
  const access = { user, overrideAccess: false } as const

  const links = await payload.find({ collection: 'guardian-links', depth: 1, limit: 50, ...access })

  const cards = await Promise.all(
    links.docs.map(async (link) => {
      const learnerId = idOf(link.learner)
      const consented = link.consentStatus === 'granted' && Boolean(link.verifiedAt)
      if (!consented || !learnerId) return { link, learnerId, enrolments: [], submissions: [] }
      const [enrolments, submissions] = await Promise.all([
        payload.find({ collection: 'enrolments', where: { learner: { equals: learnerId } }, depth: 1, ...access }),
        payload.find({ collection: 'submissions', where: { learner: { equals: learnerId } }, depth: 1, limit: 100, ...access }),
      ])
      return { link, learnerId, enrolments: enrolments.docs, submissions: submissions.docs }
    }),
  )

  return (
    <>
      <PageTitle
        title={`Welcome, ${user.name}`}
        intro="You can see a learner’s enrolment and results while consent is granted. You can withdraw consent at any time."
      />
      <Notice error={error} ok={ok} />
      {cards.length === 0 ? (
        <p className={card}>No learners are linked to your account yet. EduSA verifies each link before you can see anything.</p>
      ) : (
        <ul className="grid gap-5">
          {cards.map(({ link, enrolments, submissions }) => {
            const learner = typeof link.learner === 'object' ? link.learner : null
            const status = link.consentStatus
            return (
              <li key={link.id} className={card}>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-lg font-extrabold text-[#142B4A]">{learner?.name ?? 'Learner (awaiting verification)'}</h2>
                  <Badge tone={status === 'granted' ? 'green' : status === 'pending' ? 'gold' : 'red'}>
                    Consent {status}
                  </Badge>
                  <span className="text-sm">{link.relationship}</span>
                  {status !== 'withdrawn' ? (
                    <form action={withdrawConsent} className="ml-auto">
                      <input type="hidden" name="id" value={link.id} />
                      <button className={outline}>Withdraw consent</button>
                    </form>
                  ) : null}
                </div>

                {status === 'pending' ? (
                  <p className="mt-3 text-sm">EduSA is still verifying this link. You will see records once consent is granted.</p>
                ) : null}
                {status === 'withdrawn' ? <p className="mt-3 text-sm">You withdrew consent. Records are hidden from you.</p> : null}

                {status === 'granted' ? (
                  <div className="mt-4 grid gap-4">
                    <div>
                      <h3 className="mb-1 font-bold text-[#142B4A]">Enrolment</h3>
                      {enrolments.length === 0 ? (
                        <p className="text-sm">No enrolment yet.</p>
                      ) : (
                        <ul className="text-sm">
                          {enrolments.map((e) => (
                            <li key={e.id}>
                              {e.gradeLevel} · {e.academicYear} · {typeof e.institution === 'object' ? e.institution.name : ''} ({e.status})
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div>
                      <h3 className="mb-1 font-bold text-[#142B4A]">Results</h3>
                      {submissions.length === 0 ? (
                        <p className="text-sm">No work submitted yet.</p>
                      ) : (
                        <ul className="grid gap-1 text-sm">
                          {submissions.map((s) => {
                            const topic = typeof s.topic === 'object' ? s.topic : null
                            return (
                              <li key={s.id} className="flex flex-wrap gap-2">
                                <span className="font-semibold">{topic?.title ?? 'Topic'}</span>
                                {s.status === 'marked' ? (
                                  <Badge tone="green">
                                    {s.marks}/{topic ? totalMarks(topic) : '?'}
                                  </Badge>
                                ) : (
                                  <Badge tone="blue">Awaiting marking</Badge>
                                )}
                              </li>
                            )
                          })}
                        </ul>
                      )}
                    </div>
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
