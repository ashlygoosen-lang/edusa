import type { Access, CollectionConfig, Where } from 'payload'
import { adminOnly, adminOnlyField, appUser, consentedLearnerIds, isAdmin, ownInstitutionId } from '../access'

/**
 * App accounts (learners, guardians, teachers). Separate from `admins`, which are
 * CMS staff only. Accounts are created by administrators after identity and
 * consent checks; there is deliberately no public sign-up. Data is minimised:
 * name, email, role and institution only.
 */
const readUsers: Access = async ({ req }) => {
  if (isAdmin(req)) return true
  const user = appUser(req)
  if (!user) return false
  const or: Where[] = [{ id: { equals: user.id } }]
  if (user.role === 'teacher') {
    const institution = ownInstitutionId(req)
    if (institution !== undefined) {
      or.push({ and: [{ institution: { equals: institution } }, { role: { equals: 'learner' } }] })
    }
  }
  if (user.role === 'guardian') {
    const ids = await consentedLearnerIds(req)
    if (ids.length) or.push({ id: { in: ids } })
  }
  return { or }
}

const updateSelfOrAdmin: Access = ({ req }) => {
  if (isAdmin(req)) return true
  const user = appUser(req)
  return user ? { id: { equals: user.id } } : false
}

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    group: 'People & Access',
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role', 'institution'],
  },
  auth: {
    tokenExpiration: 60 * 60 * 8,
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    create: adminOnly,
    read: readUsers,
    update: updateSelfOrAdmin,
    delete: adminOnly,
    // App accounts never open the Payload Admin panel.
    admin: () => false,
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    {
      name: 'role',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Learner', value: 'learner' },
        { label: 'Guardian', value: 'guardian' },
        { label: 'Teacher', value: 'teacher' },
      ],
      // Roles are assigned by administrators after verification; never self-service.
      access: { create: adminOnlyField, update: adminOnlyField },
    },
    {
      name: 'institution',
      type: 'relationship',
      relationTo: 'institutions',
      index: true,
      admin: { description: 'Required for learners and teachers. Guardians are linked through Guardian Links.' },
      access: { create: adminOnlyField, update: adminOnlyField },
      validate: (value: unknown, { siblingData }: { siblingData: { role?: string } }) =>
        !value && (siblingData?.role === 'learner' || siblingData?.role === 'teacher')
          ? 'Learners and teachers must belong to an institution.'
          : true,
    },
  ],
  versions: false,
}
