import { redirect } from 'next/navigation'
import { getSession } from '@/lib/portal'
import { changePassword } from '../actions'
import { Notice, PageTitle, card, field, gold, label } from '../ui'

export const metadata = { title: 'My account | EduSA Portal' }

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const { user } = await getSession()
  if (!user) redirect('/portal/login')
  const { error, ok } = await searchParams
  return (
    <div className="max-w-md">
      <PageTitle title="My account" />
      <dl className={`${card} mb-6 grid gap-1 text-sm`}>
        <div className="flex gap-2"><dt className="font-bold text-[#142B4A]">Name</dt><dd>{user.name}</dd></div>
        <div className="flex gap-2"><dt className="font-bold text-[#142B4A]">Email</dt><dd>{user.email}</dd></div>
        <div className="flex gap-2"><dt className="font-bold text-[#142B4A]">Role</dt><dd className="capitalize">{user.role}</dd></div>
      </dl>
      <form action={changePassword} className={`${card} grid gap-4`}>
        <h2 className="text-lg font-extrabold text-[#142B4A]">Change password</h2>
        <Notice error={error} ok={ok} />
        <div>
          <label htmlFor="current" className={label}>Current password</label>
          <input id="current" name="current" type="password" autoComplete="current-password" required className={field} />
        </div>
        <div>
          <label htmlFor="next" className={label}>New password (10 or more characters)</label>
          <input id="next" name="next" type="password" autoComplete="new-password" minLength={10} required className={field} />
        </div>
        <div>
          <label htmlFor="confirm" className={label}>Repeat new password</label>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} required className={field} />
        </div>
        <button className={`${gold} justify-self-start`}>Change password</button>
      </form>
    </div>
  )
}
