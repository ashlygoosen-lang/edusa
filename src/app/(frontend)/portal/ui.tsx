import type { ReactNode } from 'react'

export const card = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'
export const gold =
  'inline-flex min-h-11 items-center justify-center rounded-xl bg-[#D5AD55] px-5 py-2 text-sm font-extrabold text-[#142B4A] hover:bg-[#e4bf71]'
export const outline =
  'inline-flex min-h-11 items-center justify-center rounded-xl border border-[#142B4A] px-4 py-2 text-sm font-bold text-[#142B4A] hover:bg-[#EAF1F8]'
export const field =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#142B4A] focus:border-[#a16c17]'
export const label = 'mb-1 block text-sm font-bold text-[#142B4A]'

export function Notice({ error, ok }: { error?: string; ok?: string }) {
  if (!error && !ok) return null
  return (
    <p
      role={error ? 'alert' : 'status'}
      className={`mb-4 rounded-xl border px-4 py-3 text-sm font-semibold ${
        error ? 'border-red-200 bg-red-50 text-red-900' : 'border-emerald-200 bg-emerald-50 text-emerald-900'
      }`}
    >
      {error || ok}
    </p>
  )
}

const tones = {
  gold: 'bg-amber-100 text-amber-900',
  green: 'bg-emerald-100 text-emerald-900',
  blue: 'bg-sky-100 text-sky-900',
  grey: 'bg-slate-100 text-slate-700',
  red: 'bg-red-100 text-red-900',
}
export function Badge({ children, tone = 'grey' }: { children: ReactNode; tone?: keyof typeof tones }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-extrabold ${tones[tone]}`}>{children}</span>
}

export function PageTitle({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-extrabold text-[#142B4A]">{title}</h1>
      {intro ? <p className="mt-1 max-w-2xl text-slate-600">{intro}</p> : null}
    </div>
  )
}
