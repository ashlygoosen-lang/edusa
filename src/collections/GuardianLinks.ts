import type { CollectionBeforeChangeHook, CollectionBeforeValidateHook, CollectionConfig, Where } from 'payload'
import { APIError, ValidationError } from 'payload'
import { adminOnly, appUser, idOf, isAdmin } from '../access'

const validateLink: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  const merged = { ...originalDoc, ...data }
  const guardianId = idOf(merged.guardian)
  const learnerId = idOf(merged.learner)
  if (!guardianId || !learnerId) return data
  const errors: { path: string; message: string }[] = []

  const [guardian, learner] = await Promise.all([
    req.payload.findByID({ collection: 'users', id: guardianId, depth: 0, overrideAccess: true, req }),
    req.payload.findByID({ collection: 'users', id: learnerId, depth: 0, overrideAccess: true, req }),
  ])
  if (guardian.role !== 'guardian') errors.push({ path: 'guardian', message: 'The selected account is not a guardian.' })
  if (learner.role !== 'learner') errors.push({ path: 'learner', message: 'The selected account is not a learner.' })

  const clash = await req.payload.find({
    collection: 'guardian-links',
    where: {
      and: [
        { guardian: { equals: guardianId } },
        { learner: { equals: learnerId } },
        ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  if (clash.totalDocs > 0) errors.push({ path: 'learner', message: 'This guardian is already linked to this learner.' })

  if (errors.length) throw new ValidationError({ collection: 'guardian-links', errors, req })
  return data
}

const enforceConsentRules: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  // No user means trusted server code; anonymous requests are rejected by access first.
  if (!req.user || isAdmin(req)) {
    if (data.consentStatus === 'granted' && originalDoc?.consentStatus !== 'granted') {
      data.verifiedBy = req.user?.id
      data.verifiedAt = new Date().toISOString()
      data.consentRecordedAt = data.verifiedAt
    }
    if (data.consentStatus === 'withdrawn' && originalDoc?.consentStatus !== 'withdrawn') {
      data.consentWithdrawnAt = new Date().toISOString()
    }
    return data
  }
  // A guardian may do exactly one thing: withdraw their own consent.
  const user = appUser(req)
  if (!user || user.role !== 'guardian' || !originalDoc || idOf(originalDoc.guardian) !== user.id) {
    throw new APIError('Not allowed.', 403)
  }
  if (data.consentStatus !== 'withdrawn') {
    throw new APIError('Guardians can only withdraw consent. Contact EduSA to change a link.', 403)
  }
  return {
    ...originalDoc,
    consentStatus: 'withdrawn',
    consentWithdrawnAt: new Date().toISOString(),
  }
}

export const GuardianLinks: CollectionConfig = {
  slug: 'guardian-links',
  admin: {
    group: 'Enrolment',
    defaultColumns: ['guardian', 'learner', 'relationship', 'consentStatus'],
    description: 'Verified guardian-to-learner relationships and consent. Guardians see consented learners only.',
  },
  access: {
    create: adminOnly,
    read: ({ req }) => {
      if (isAdmin(req)) return true
      const user = appUser(req)
      const asGuardian: Where = { guardian: { equals: user?.id } }
      const asLearner: Where = { learner: { equals: user?.id } }
      if (user?.role === 'guardian') return asGuardian
      if (user?.role === 'learner') return asLearner
      return false
    },
    update: ({ req }) => {
      if (isAdmin(req)) return true
      const user = appUser(req)
      return user?.role === 'guardian' ? { guardian: { equals: user.id } } : false
    },
    delete: adminOnly,
  },
  hooks: { beforeValidate: [validateLink], beforeChange: [enforceConsentRules] },
  fields: [
    { name: 'guardian', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'learner', type: 'relationship', relationTo: 'users', required: true, index: true },
    {
      name: 'relationship',
      type: 'select',
      required: true,
      options: ['Parent', 'Legal guardian', 'Caregiver'],
    },
    {
      name: 'consentStatus',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: ['pending', 'granted', 'withdrawn'],
    },
    { name: 'consentRecordedAt', type: 'date', admin: { readOnly: true } },
    { name: 'consentWithdrawnAt', type: 'date', admin: { readOnly: true } },
    { name: 'verifiedBy', type: 'relationship', relationTo: 'admins', admin: { readOnly: true } },
    { name: 'verifiedAt', type: 'date', admin: { readOnly: true } },
  ],
  versions: false,
}
