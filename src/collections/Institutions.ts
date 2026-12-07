import type { Access, CollectionConfig } from 'payload'
import { adminOnly, appUser, isAdmin, ownInstitutionId } from '../access'
import { provinces, toOptions } from './shared'

const readOwnInstitution: Access = ({ req }) => {
  if (isAdmin(req)) return true
  if (!appUser(req)) return false
  const institution = ownInstitutionId(req)
  return institution !== undefined ? { id: { equals: institution } } : false
}

export const Institutions: CollectionConfig = {
  slug: 'institutions',
  admin: { group: 'People & Access', useAsTitle: 'name', defaultColumns: ['name', 'province', 'type'] },
  access: { create: adminOnly, read: readOwnInstitution, update: adminOnly, delete: adminOnly },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'name' },
    {
      type: 'row',
      fields: [
        { name: 'province', type: 'select', required: true, options: toOptions(provinces) },
        {
          name: 'type',
          type: 'select',
          required: true,
          options: ['Preschool', 'Primary school', 'Secondary school', 'Sports academy', 'Other'],
        },
      ],
    },
    { name: 'emisNumber', type: 'text', admin: { description: 'Department of Basic Education EMIS number, if applicable.' } },
  ],
  versions: false,
}
