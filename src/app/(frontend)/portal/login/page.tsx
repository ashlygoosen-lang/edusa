import { redirect } from 'next/navigation'
import { getSession } from '@/lib/portal'
import { login } from '../actions'
import { Notice, PageTitle, card, field, gold, label } from '../ui'

export const metadata = { title: 'Sign in | EduSA Portal' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { user } = await getSession()
  if (user) redirect('/portal')
  const { error } = await searchParams
  return (
    <div className="mx-auto max-w-md">
      <PageTitle
        title="Sign in"
        intro="Learners, guardians and teachers sign in with the account their school or EduSA created for them."
      />
      <form action={login} className={card}>
        <Notice error={error} />
        <div className="mb-4">
          <label htmlFor="email" className={label}>
            Email
          </label>
          <input id="email" name="email" type="email" autoComplete="username" required className={field} />
        </div>
        <div className="mb-5">
          <label htmlFor="password" className={label}>
            Password
          </label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className={field} />
        </div>
        <button className={`${gold} w-full`}>Sign in</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        There is no public sign-up. Ask your school or EduSA to set up your account.
      </p>
    </div>
  )
}
