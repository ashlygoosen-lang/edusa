import type { Access, CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { APIError, ValidationError } from 'payload'
import { adminOnly, appUser, hasRole, idOf, isAdmin, learnerRecordScope, ownInstitutionId, teacherOrAdminField } from '../access'

type Req = Parameters<CollectionBeforeChangeHook>[0]['req']
const invalid = (req: Req, path: string, message: string): never => {
  throw new ValidationError({ collection: 'submissions', errors: [{ path, message }], req })
}

const totalMarks = (topic: { activities?: { marks?: number | null }[] | null }) =>
  (topic.activities ?? []).reduce((sum, activity) => sum + (activity.marks ?? 0), 0)

const createSubmission: Access = ({ req }) => hasRole(req, 'learner')

/** Teachers mark work for their own institution; administrators can mark anything. */
const updateSubmission: Access = ({ req }) => {
  if (isAdmin(req)) return true
  const institution = ownInstitutionId(req)
  return hasRole(req, 'teacher') && institution !== undefined ? { institution: { equals: institution } } : false
}

const enforceWorkflow: CollectionBeforeChangeHook = async ({ data, originalDoc, operation, req }) => {
  if (operation === 'create') {
    const user = appUser(req)
    if (!user || user.role !== 'learner') throw new APIError('Only learners can submit work.', 403)

    const topicId = idOf(data.topic)
    if (!topicId) return invalid(req, 'topic', 'Choose a topic.')
    const topic = await req.payload
      .findByID({ collection: 'topics', id: topicId, depth: 0, overrideAccess: true, req })
      .catch(() => null)
    if (!topic || topic._status !== 'published') return invalid(req, 'topic', 'This topic is not available.')

    // The server, not the client, decides which level a learner may work at.
    const enrolment = await req.payload.find({
      collection: 'enrolments',
      where: {
        and: [
          { learner: { equals: user.id } },
          { status: { equals: 'active' } },
          { gradeLevel: { equals: topic.gradeLevel } },
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    })
    const active = enrolment.docs[0]
    if (!active) return invalid(req, 'topic', `You are not enrolled for ${topic.gradeLevel}.`)

    const answers = Array.isArray(data.answers) ? data.answers : []
    if (answers.length > (topic.activities?.length ?? 0)) return invalid(req, 'answers', 'Too many answers for this topic.')

    const repeat = await req.payload.find({
      collection: 'submissions',
      where: { and: [{ learner: { equals: user.id } }, { topic: { equals: topicId } }] },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req,
    })
    if (repeat.totalDocs > 0) return invalid(req, 'topic', 'You have already submitted this topic.')

    return {
      topic: topicId,
      answers,
      learner: user.id,
      enrolment: active.id,
      institution: idOf(active.institution),
      status: 'submitted',
      submittedAt: new Date().toISOString(),
    }
  }

  // Updates are marking only. Everything the learner wrote stays as submitted.
  const next = { ...originalDoc } as Record<string, unknown>
  if (data.marks !== undefined && data.marks !== null) {
    const topic = await req.payload.findByID({
      collection: 'topics',
      id: idOf(originalDoc.topic)!,
      depth: 0,
      overrideAccess: true,
      req,
    })
    const max = totalMarks(topic)
    if (typeof data.marks !== 'number' || data.marks < 0 || data.marks > max) {
      return invalid(req, 'marks', `Marks must be between 0 and ${max}.`)
    }
    next.marks = data.marks
    next.status = 'marked'
    next.markedBy = req.user?.id
    next.markedByType = req.user?.collection
    next.markedAt = new Date().toISOString()
  }
  if (data.feedback !== undefined) next.feedback = data.feedback
  return next
}

export const Submissions: CollectionConfig = {
  slug: 'submissions',
  admin: {
    group: 'Assessment',
    defaultColumns: ['learner', 'topic', 'status', 'marks', 'submittedAt'],
    description: 'Learner work and marking. Learners and consented guardians see their own; teachers see their institution.',
  },
  access: {
    create: createSubmission,
    read: ({ req }) => learnerRecordScope(req),
    update: updateSubmission,
    delete: adminOnly,
  },
  hooks: { beforeChange: [enforceWorkflow] },
  fields: [
    { name: 'topic', type: 'relationship', relationTo: 'topics', required: true, index: true },
    {
      name: 'answers',
      type: 'array',
      maxRows: 30,
      fields: [
        { name: 'activityIndex', type: 'number', required: true, min: 0 },
        { name: 'response', type: 'textarea', required: true, maxLength: 4000 },
      ],
    },
    // Server-owned: set by the workflow hook, never trusted from the client.
    { name: 'learner', type: 'relationship', relationTo: 'users', index: true, admin: { readOnly: true } },
    { name: 'enrolment', type: 'relationship', relationTo: 'enrolments', admin: { readOnly: true } },
    { name: 'institution', type: 'relationship', relationTo: 'institutions', index: true, admin: { readOnly: true } },
    { name: 'status', type: 'select', defaultValue: 'submitted', options: ['submitted', 'marked'], admin: { readOnly: true } },
    { name: 'submittedAt', type: 'date', admin: { readOnly: true } },
    {
      name: 'marks',
      type: 'number',
      min: 0,
      access: { create: () => false, update: teacherOrAdminField },
    },
    {
      name: 'feedback',
      type: 'textarea',
      maxLength: 2000,
      access: { create: () => false, update: teacherOrAdminField },
    },
    { name: 'markedBy', type: 'text', admin: { readOnly: true } },
    { name: 'markedByType', type: 'text', admin: { readOnly: true } },
    { name: 'markedAt', type: 'date', admin: { readOnly: true } },
  ],
  versions: false,
}
