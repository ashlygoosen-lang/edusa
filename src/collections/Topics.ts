import type { Access, CollectionBeforeChangeHook, CollectionConfig, Where } from 'payload'
import { APIError } from 'payload'
import { adminOnly, adminOnlyField, appUser, hasRole, isAdmin, teacherOrAdminField } from '../access'
import { gradeLevels, toOptions } from './shared'

/** Public sees published topics only; teachers also see their own drafts. */
const readTopics: Access = ({ req }) => {
  if (isAdmin(req)) return true
  const user = appUser(req)
  const published: Where = { _status: { equals: 'published' } }
  if (user?.role === 'teacher') {
    const own: Where = { owner: { equals: user.id } }
    return { or: [published, own] }
  }
  return published
}

const createTopics: Access = ({ req }) => isAdmin(req) || hasRole(req, 'teacher')

/** Teachers may edit only their own unpublished drafts. Published edits go through an administrator. */
const updateTopics: Access = ({ req }) => {
  if (isAdmin(req)) return true
  const user = appUser(req)
  if (user?.role !== 'teacher') return false
  const own: Where = { owner: { equals: user.id } }
  const unpublished: Where = { _status: { not_equals: 'published' } }
  return { and: [own, unpublished] }
}

const enforceAuthoring: CollectionBeforeChangeHook = ({ data, originalDoc, operation, req }) => {
  // No user means trusted server code (seeding, data tooling): anonymous requests
  // never get this far because the collection access functions reject them first.
  if (!req.user || isAdmin(req)) return data
  const user = appUser(req)
  if (!user || user.role !== 'teacher') throw new APIError('Not allowed.', 403)
  if (data._status === 'published') {
    throw new APIError('Only an administrator can publish a topic after curriculum review.', 403)
  }
  data._status = 'draft'
  data.owner = operation === 'create' ? user.id : (originalDoc?.owner ?? user.id)
  return data
}

export const Topics: CollectionConfig = {
  slug: 'topics',
  admin: { group: 'Curriculum', useAsTitle: 'title', defaultColumns: ['title', 'subject', 'gradeLevel', '_status'] },
  access: { create: createTopics, read: readTopics, update: updateTopics, delete: adminOnly },
  hooks: { beforeChange: [enforceAuthoring] },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'title' },
    {
      type: 'row',
      fields: [
        { name: 'subject', type: 'relationship', relationTo: 'subjects', required: true, index: true },
        { name: 'gradeLevel', type: 'select', required: true, index: true, options: toOptions(gradeLevels) },
      ],
    },
    { name: 'summary', type: 'textarea', maxLength: 500 },
    {
      name: 'lessonSteps',
      type: 'array',
      maxRows: 30,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'body', type: 'textarea', required: true, maxLength: 4000 },
      ],
    },
    {
      name: 'activities',
      type: 'array',
      maxRows: 30,
      fields: [
        { name: 'prompt', type: 'textarea', required: true, maxLength: 2000 },
        { name: 'marks', type: 'number', required: true, min: 1, max: 100, defaultValue: 1 },
        {
          name: 'answerGuide',
          type: 'textarea',
          maxLength: 2000,
          admin: { description: 'Marking guide. Visible to teachers and administrators only.' },
          access: { read: teacherOrAdminField },
        },
      ],
    },
    { name: 'video', type: 'upload', relationTo: 'media' },
    {
      name: 'sourceMaterials',
      type: 'relationship',
      relationTo: 'approved-materials',
      hasMany: true,
      admin: { description: 'Reviewed sources this topic is based on.' },
      access: { read: adminOnlyField, create: adminOnlyField, update: adminOnlyField },
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      admin: { readOnly: true, position: 'sidebar', description: 'Set automatically for teacher-authored drafts.' },
    },
  ],
}
