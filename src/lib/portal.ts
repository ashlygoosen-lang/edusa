import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import type { Payload } from 'payload'
import type { Topic, User } from '@/payload-types'
import { getPayloadClient } from './payload'

export type Role = 'learner' | 'guardian' | 'teacher'
/** Shape Payload expects for `user` when running the Local API with access control on. */
export type AppUser = User & { collection: 'users' }

export async function getSession(): Promise<{ payload: Payload; user: AppUser | null }> {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  const appUser = user && (user as { collection?: string }).collection === 'users' ? (user as unknown as AppUser) : null
  return { payload, user: appUser }
}

/** Sends visitors to sign in, and signed-in people to their own area if they ask for another role's page. */
export async function requireRole(role: Role) {
  const { payload, user } = await getSession()
  if (!user) redirect('/portal/login')
  if (user.role !== role) redirect('/portal')
  return { payload, user }
}

export const idOf = (value: unknown): string | undefined =>
  value && typeof value === 'object' ? (value as { id?: string }).id : (value as string | undefined) || undefined

export const totalMarks = (topic: Pick<Topic, 'activities'>) =>
  (topic.activities ?? []).reduce((sum, activity) => sum + (activity.marks ?? 0), 0)

/** Turns a Payload error into text that is safe and useful to show on screen. */
export function errorText(error: unknown): string {
  const e = error as {
    data?: { errors?: { message?: string; path?: string }[] }
    isPublic?: boolean
    status?: number
    message?: string
  }
  // Generic field messages ("This field is required.") are useless without the field name.
  const fieldErrors = e?.data?.errors
    ?.map((item) => (item.message?.startsWith('This field') && item.path ? `${item.path}: ${item.message}` : item.message))
    .filter(Boolean)
  if (fieldErrors?.length) return [...new Set(fieldErrors)].join(' ')
  if (e?.status === 403) return 'You do not have permission to do that.'
  if (e?.isPublic && e.message) return e.message
  return 'Something went wrong. Please try again.'
}

export const back = (path: string, kind: 'error' | 'ok', message: string) =>
  `${path}${path.includes('?') ? '&' : '?'}${kind}=${encodeURIComponent(message)}`
