import type { CollectionConfig } from 'payload'
import { adminOnly } from '../access'
import { gradeLevels, toOptions } from './shared'

export const Subjects: CollectionConfig = {
  slug: 'subjects',
  admin: { group: 'Curriculum', useAsTitle: 'name', defaultColumns: ['name', 'levels'] },
  access: { create: adminOnly, read: () => true, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'name' },
    { name: 'description', type: 'textarea', maxLength: 500 },
    { name: 'levels', type: 'select', hasMany: true, options: toOptions(gradeLevels) },
  ],
  versions: false,
}
