import type { CollectionBeforeChangeHook, CollectionBeforeValidateHook, CollectionConfig } from 'payload'
import { ValidationError } from 'payload'
import { adminOnly, idOf, isAdmin, learnerRecordScope } from '../access'
import { gradeLevels, toOptions } from './shared'

const fail = (req: Parameters<CollectionBeforeValidateHook>[0]['req'], path: string, message: string): never => {
  throw new ValidationError({ collection: 'enrolments', errors: [{ path, message }], req })
}

/**
 * Durable invariants live here (not only in the UI): the learner must be a learner,
 * the institution must be theirs, and there is at most one open enrolment per year.
 */
const validateEnrolment: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  const merged = { ...originalDoc, ...data }
  const learnerId = idOf(merged.learner)
  const institutionId = idOf(merged.institution)
  if (!learnerId || !institutionId) return data

  const learner = await req.payload.findByID({ collection: 'users', id: learnerId, depth: 0, overrideAccess: true, req })
  if (learner.role !== 'learner') fail(req, 'learner', 'The selected account is not a learner.')
  if (idOf(learner.institution) !== institutionId) {
    fail(req, 'institution', 'The institution must match the learner’s institution.')
  }

  if (merged.status !== 'withdrawn') {
    const clash = await req.payload.find({
      collection: 'enrolments',
      where: {
        and: [
          { learner: { equals: learnerId } },
          { academicYear: { equals: merged.academicYear } },
          { status: { not_equals: 'withdrawn' } },
          ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    })
    if (clash.totalDocs > 0) fail(req, 'academicYear', 'This learner already has an open enrolment for that year.')
  }
  return data
}

/** Record which administrator approved the enrolment or promotion. */
const stampApproval: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  const becomingActive = data.status === 'active' && originalDoc?.status !== 'active'
  const gradeChanged = originalDoc && data.gradeLevel && data.gradeLevel !== originalDoc.gradeLevel
  if ((becomingActive || gradeChanged) && isAdmin(req)) {
    data.approvedBy = req.user?.id
    data.approvedAt = new Date().toISOString()
  }
  return data
}

export const Enrolments: CollectionConfig = {
  slug: 'enrolments',
  admin: {
    group: 'Enrolment',
    defaultColumns: ['learner', 'institution', 'gradeLevel', 'academicYear', 'status'],
  },
  access: {
    create: adminOnly,
    read: ({ req }) => learnerRecordScope(req),
    // Grade level and promotion are decided by administrators only.
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: { beforeValidate: [validateEnrolment], beforeChange: [stampApproval] },
  fields: [
    { name: 'learner', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'institution', type: 'relationship', relationTo: 'institutions', required: true, index: true },
    {
      type: 'row',
      fields: [
        { name: 'gradeLevel', type: 'select', required: true, options: toOptions(gradeLevels) },
        { name: 'academicYear', type: 'number', required: true, min: 2024, max: 2100 },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: ['pending', 'active', 'withdrawn', 'completed'],
    },
    { name: 'approvedBy', type: 'relationship', relationTo: 'admins', admin: { readOnly: true } },
    { name: 'approvedAt', type: 'date', admin: { readOnly: true } },
  ],
  versions: false,
}
