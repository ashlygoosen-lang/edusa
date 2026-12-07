import type { Access, CollectionConfig } from 'payload'

const adminsOnly: Access = ({ req }) => req.user?.collection === 'admins'

export const ApprovedMaterials: CollectionConfig = {
  slug: 'approved-materials',
  admin: {
    group: 'Education Governance',
    useAsTitle: 'title',
    defaultColumns: ['title', 'country', 'educationLevel', 'subject', '_status'],
  },
  access: {
    create: adminsOnly,
    delete: adminsOnly,
    read: adminsOnly,
    update: adminsOnly,
  },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'title' },
    {
      type: 'row',
      fields: [
        { name: 'country', type: 'text', required: true, defaultValue: 'South Africa' },
        {
          name: 'educationLevel',
          type: 'select',
          required: true,
          options: ['Preschool', 'Grade R–3', 'Grade 4–6', 'Grade 7–9', 'Grade 10–12', 'Post-school', 'Sports'],
        },
      ],
    },
    { name: 'subject', type: 'text', required: true },
    { name: 'topic', type: 'text', required: true },
    { name: 'language', type: 'text', required: true, defaultValue: 'English' },
    {
      name: 'materialType',
      type: 'select',
      required: true,
      options: ['Curriculum document', 'Teacher notes', 'Learner notes', 'Assessment', 'Video', 'Audio', 'Sports standard', 'Other'],
    },
    { name: 'sourceOrganisation', type: 'text', required: true },
    { name: 'sourceURL', type: 'text' },
    {
      name: 'rightsBasis',
      type: 'select',
      required: true,
      options: ['Owned by EduSA', 'Licensed', 'Open licence', 'Public official source', 'Permission pending'],
    },
    { name: 'rightsNotes', type: 'textarea', required: true },
    { name: 'file', type: 'upload', relationTo: 'media' },
    { name: 'reviewNotes', type: 'textarea', required: true },
    { name: 'reviewedBy', type: 'text', required: true },
    { name: 'reviewedAt', type: 'date', required: true },
    {
      name: 'approvedForAITeaching',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Only enable after educational, rights, safety and source review.' },
    },
  ],
}
