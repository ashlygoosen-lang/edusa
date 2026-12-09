'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import type { Topic } from '@/payload-types'
import { back, errorText, getSession, requireRole } from '@/lib/portal'
import { getPayloadClient } from '@/lib/payload'

const text = (data: FormData, key: string) => String(data.get(key) ?? '').trim()

export async function login(data: FormData) {
  const email = text(data, 'email').toLowerCase()
  const password = String(data.get('password') ?? '')
  const payload = await getPayloadClient()
  let signedIn = false
  try {
    const result = await payload.login({ collection: 'users', data: { email, password } })
    if (result.token) {
      ;(await cookies()).set(`${payload.config.cookiePrefix}-token`, result.token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        expires: result.exp ? new Date(result.exp * 1000) : undefined,
      })
      signedIn = true
    }
  } catch {
    // Same message for every failure so the form never reveals whether an email exists.
  }
  redirect(signedIn ? '/portal' : back('/portal/login', 'error', 'Incorrect email or password, or the account is temporarily locked.'))
}

export async function logout() {
  const payload = await getPayloadClient()
  ;(await cookies()).delete(`${payload.config.cookiePrefix}-token`)
  redirect('/portal/login')
}

export async function submitWork(data: FormData) {
  const { payload, user } = await requireRole('learner')
  const topic = text(data, 'topic')
  const page = `/portal/learner/topics/${encodeURIComponent(topic)}`
  const count = Math.min(Number(data.get('count')) || 0, 30)
  const answers = []
  for (let i = 0; i < count; i++) {
    const response = text(data, `answer-${i}`)
    if (response) answers.push({ activityIndex: i, response })
  }
  if (!answers.length) redirect(back(page, 'error', 'Write at least one answer before submitting.'))

  let failure = ''
  try {
    await payload.create({ collection: 'submissions', data: { topic, answers }, user, overrideAccess: false })
  } catch (error) {
    failure = errorText(error)
  }
  redirect(failure ? back(page, 'error', failure) : back(page, 'ok', 'Your work was submitted. Your teacher will mark it.'))
}

export async function markSubmission(data: FormData) {
  const { payload, user } = await requireRole('teacher')
  const id = text(data, 'id')
  const page = `/portal/teacher/submissions/${encodeURIComponent(id)}`
  const raw = text(data, 'marks')
  const marks = Number(raw)
  if (raw === '' || !Number.isFinite(marks)) redirect(back(page, 'error', 'Enter the marks as a number.'))

  let failure = ''
  try {
    await payload.update({
      collection: 'submissions',
      id,
      data: { marks, feedback: text(data, 'feedback') },
      user,
      overrideAccess: false,
    })
  } catch (error) {
    failure = errorText(error)
  }
  redirect(failure ? back(page, 'error', failure) : back(page, 'ok', 'Marks saved.'))
}

export async function createDraftTopic(data: FormData) {
  const { payload, user } = await requireRole('teacher')
  const page = '/portal/teacher/topics/new'
  const activities = text(data, 'activities')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [prompt, marks, guide] = line.split('|').map((part) => part.trim())
      return { prompt, marks: Math.min(Math.max(Math.round(Number(marks)) || 1, 1), 100), answerGuide: guide || undefined }
    })
  const lesson = text(data, 'lesson')

  let failure = ''
  let created = ''
  try {
    const topic = await payload.create({
      collection: 'topics',
      data: {
        title: text(data, 'title'),
        subject: text(data, 'subject'),
        gradeLevel: text(data, 'gradeLevel') as Topic['gradeLevel'],
        summary: text(data, 'summary'),
        lessonSteps: lesson ? [{ title: 'Lesson', body: lesson }] : [],
        activities,
        _status: 'draft',
        // `slug` is generated from the title by Payload; the generated type just marks it required.
      } as Omit<Topic, 'id' | 'createdAt' | 'updatedAt'>,
      // draft:false keeps required-field validation on; _status:'draft' still keeps it unpublished.
      draft: false,
      user,
      overrideAccess: false,
    })
    created = topic.title
  } catch (error) {
    failure = errorText(error)
  }
  redirect(
    failure
      ? back(page, 'error', failure)
      : back('/portal/teacher', 'ok', `Draft “${created}” saved. An administrator publishes it after review.`),
  )
}

export async function withdrawConsent(data: FormData) {
  const { payload, user } = await requireRole('guardian')
  let failure = ''
  try {
    await payload.update({
      collection: 'guardian-links',
      id: text(data, 'id'),
      data: { consentStatus: 'withdrawn' },
      user,
      overrideAccess: false,
    })
  } catch (error) {
    failure = errorText(error)
  }
  redirect(failure ? back('/portal/guardian', 'error', failure) : back('/portal/guardian', 'ok', 'Consent withdrawn. Access to this learner’s records has been removed.'))
}

export async function changePassword(data: FormData) {
  const { payload, user } = await getSession()
  if (!user) redirect('/portal/login')
  const page = '/portal/account'
  const current = String(data.get('current') ?? '')
  const next = String(data.get('next') ?? '')
  if (next.length < 10) redirect(back(page, 'error', 'Use at least 10 characters for the new password.'))
  if (next !== String(data.get('confirm') ?? '')) redirect(back(page, 'error', 'The new passwords do not match.'))
  if (next === current) redirect(back(page, 'error', 'Choose a password you have not used before.'))

  let failure = ''
  try {
    // Re-check the current password so a borrowed, signed-in device cannot change it.
    await payload.login({ collection: 'users', data: { email: user.email, password: current } })
    await payload.update({ collection: 'users', id: user.id, data: { password: next }, user, overrideAccess: false })
  } catch (error) {
    failure = (error as { status?: number })?.status === 401 ? 'Your current password is incorrect.' : errorText(error)
  }
  redirect(failure ? back(page, 'error', failure) : back(page, 'ok', 'Password changed.'))
}
