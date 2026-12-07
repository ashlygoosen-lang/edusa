import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

export type AppRole = 'learner' | 'guardian' | 'teacher'
export type ID = string | number

type AppUser = { id: ID; collection: 'users'; role?: AppRole; institution?: unknown }

/** Relationship values may arrive as an ID or a populated document. */
export const idOf = (value: unknown): ID | undefined => {
  if (value === null || value === undefined) return undefined
  if (typeof value === 'object') return (value as { id?: ID }).id
  return value as ID
}

/** Payload Admin users (CMS staff). They are never app accounts. */
export const isAdmin = (req: PayloadRequest): boolean => req.user?.collection === 'admins'

/** The signed-in app account (learner, guardian or teacher), if any. */
export const appUser = (req: PayloadRequest): AppUser | null =>
  req.user?.collection === 'users' ? (req.user as unknown as AppUser) : null

export const hasRole = (req: PayloadRequest, ...roles: AppRole[]): boolean => {
  const user = appUser(req)
  return Boolean(user?.role && roles.includes(user.role))
}

export const adminOnly: Access = ({ req }) => isAdmin(req)
export const adminOnlyField: FieldAccess = ({ req }) => isAdmin(req)
export const teacherOrAdminField: FieldAccess = ({ req }) => isAdmin(req) || hasRole(req, 'teacher')

/** The institution of the signed-in teacher or learner. */
export const ownInstitutionId = (req: PayloadRequest): ID | undefined => idOf(appUser(req)?.institution)

/**
 * Learners a guardian may see: only those with a verified link whose consent is
 * currently granted. Withdrawn or pending consent removes access immediately.
 */
export async function consentedLearnerIds(req: PayloadRequest): Promise<ID[]> {
  const user = appUser(req)
  if (!user || user.role !== 'guardian') return []
  const links = await req.payload.find({
    collection: 'guardian-links',
    where: {
      and: [
        { guardian: { equals: user.id } },
        { consentStatus: { equals: 'granted' } },
        { verifiedAt: { exists: true } },
      ],
    },
    depth: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  return links.docs.map((link) => idOf(link.learner)).filter((id): id is ID => id !== undefined)
}

/**
 * Read scope for records that belong to a learner (enrolments, submissions):
 * admins see all; a learner sees their own; a guardian sees consented learners;
 * a teacher sees their own institution. Anyone else sees nothing.
 */
export async function learnerRecordScope(req: PayloadRequest, learnerField = 'learner'): Promise<boolean | Where> {
  if (isAdmin(req)) return true
  const user = appUser(req)
  if (!user) return false
  if (user.role === 'learner') return { [learnerField]: { equals: user.id } }
  if (user.role === 'guardian') {
    const ids = await consentedLearnerIds(req)
    return ids.length ? { [learnerField]: { in: ids } } : false
  }
  if (user.role === 'teacher') {
    const institution = ownInstitutionId(req)
    return institution !== undefined ? { institution: { equals: institution } } : false
  }
  return false
}
