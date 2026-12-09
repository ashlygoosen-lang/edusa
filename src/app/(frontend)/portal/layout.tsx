import type { ReactNode } from 'react'
import Link from 'next/link'
import { getSession } from '@/lib/portal'
import { logout } from './actions'
import { outline } from './ui'

export const metadata = { title: 'EduSA Portal', robots: { index: false, follow: false } }

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const { user } = await getSession()
  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#34445A]">
      <header className="bg-[#142B4A] text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="inline-flex min-h-11 items-center text-lg font-extrabold">
            EduSA <span className="ml-2 rounded-full bg-[#D5AD55] px-2 py-0.5 text-xs text-[#142B4A]">Portal</span>
          </Link>
          <nav aria-label="Portal" className="flex flex-wrap items-center gap-3 text-sm font-bold">
            <Link href="/curriculum" className="inline-flex min-h-11 items-center px-2 hover:underline">
              Curriculum
            </Link>
            {user ? (
              <>
                <Link href="/portal/account" className="inline-flex min-h-11 items-center px-2 hover:underline">
                  {user.name} · <span className="ml-1 capitalize">{user.role}</span>
                </Link>
                <form action={logout}>
                  <button className={`${outline} !border-white !text-white hover:!bg-white/10`}>Sign out</button>
                </form>
              </>
            ) : null}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  )
}
