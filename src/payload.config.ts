import path from 'path'
import { buildFigmaConfig } from '@payloadcms/figma'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { fileURLToPath } from 'url'
import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import { ApprovedMaterials } from './collections/ApprovedMaterials'
import { Users } from './collections/Users'
import { Institutions } from './collections/Institutions'
import { Subjects } from './collections/Subjects'
import { Topics } from './collections/Topics'
import { Enrolments } from './collections/Enrolments'
import { GuardianLinks } from './collections/GuardianLinks'
import { Submissions } from './collections/Submissions'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const shared = {
  admin: {
    user: Admins.slug,
    constrainWidth: true,
    dashboard: {
      widgets: [],
      defaultLayout: [
        { widgetSlug: 'activity' as const, width: 'full' as const },
        { widgetSlug: 'collections' as const, width: 'full' as const },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    fallbackLanguage: 'en' as const,
    supportedLanguages: { en: adminLanguage },
  },
  collections: [
    Admins,
    Users,
    Institutions,
    Subjects,
    Topics,
    Enrolments,
    GuardianLinks,
    Submissions,
    ApprovedMaterials,
    Media,
    Folders,
    Tags,
  ],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },
}

/**
 * Default: Figma-managed (database, secrets and admin sign-in come from Figma Cloud).
 *
 * Opt-in standalone mode for other hosts such as Railway: set EDUSA_STANDALONE=1 plus
 * DATABASE_URL and PAYLOAD_SECRET. Admins then sign in with email and password; the
 * first visit to /admin creates the first administrator. Figma hosting is unaffected
 * unless EDUSA_STANDALONE is set.
 */
async function buildStandaloneConfig() {
  const { postgresAdapter } = await import('@payloadcms/db-postgres')
  const { buildConfig } = await import('payload')
  const { migrations } = await import('./migrations')
  const secret = process.env.PAYLOAD_SECRET
  const connectionString = process.env.DATABASE_URL
  if (!secret || secret.length < 32) throw new Error('PAYLOAD_SECRET is required (at least 32 characters).')
  if (!connectionString) throw new Error('DATABASE_URL is required.')
  return buildConfig({
    ...shared,
    // Types are generated deliberately (pnpm payload generate:types), never as a side effect of
    // starting the app, which would overwrite the committed string-ID types.
    typescript: { ...shared.typescript, autoGenerate: false },
    secret,
    // uuid keeps IDs as strings, matching src/payload-types.ts.
    // In production Payload does not push the schema; the committed migrations create it on startup.
    // After changing a collection run: pnpm payload migrate:create <name>
    db: postgresAdapter({ idType: 'uuid', pool: { connectionString }, prodMigrations: migrations }),
  })
}

export default process.env.EDUSA_STANDALONE === '1'
  ? buildStandaloneConfig()
  : buildFigmaConfig({
      ...shared,
      plugins: [mcpPlugin({})],
      figma: {},
    })
