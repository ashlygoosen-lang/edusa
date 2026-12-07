/**
 * Local-only Payload config used to run the access tests and regenerate types
 * outside Figma (which normally supplies the database). It reuses the exact
 * collection definitions from src/. Not used in production.
 *
 * Requires (not in package.json, because Figma manages the database):
 *   pnpm add -D @payloadcms/db-sqlite tsx
 */
import path from 'path'
import { buildConfig } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { fileURLToPath } from 'url'
import { Admins } from '../src/collections/Admins'
import { ApprovedMaterials } from '../src/collections/ApprovedMaterials'
import { Enrolments } from '../src/collections/Enrolments'
import { Folders } from '../src/collections/Folders'
import { GuardianLinks } from '../src/collections/GuardianLinks'
import { Institutions } from '../src/collections/Institutions'
import { Media } from '../src/collections/Media'
import { Subjects } from '../src/collections/Subjects'
import { Submissions } from '../src/collections/Submissions'
import { Tags } from '../src/collections/Tags'
import { Topics } from '../src/collections/Topics'
import { Users } from '../src/collections/Users'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  secret: 'local-test-secret-not-for-production',
  db: sqliteAdapter({ client: { url: `file:${path.resolve(dirname, '.tmp/test.db')}` } }),
  collections: [Admins, Users, Institutions, Subjects, Topics, Enrolments, GuardianLinks, Submissions, ApprovedMaterials, Media, Folders, Tags],
  localization: { locales: [{ code: 'en', label: 'English' }], fallback: true, defaultLocale: 'en' },
  typescript: { outputFile: path.resolve(dirname, '../src/payload-types.ts') },
})
