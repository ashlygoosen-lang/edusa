import { redirect } from 'next/navigation'
import { getSession } from '@/lib/portal'

export default async function PortalHome() {
  const { user } = await getSession()
  if (!user) redirect('/portal/login')
  redirect(`/portal/${user.role}`)
}
