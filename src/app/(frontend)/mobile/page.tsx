import EduSA from '../EduSA'

export default function MobilePreview() {
  return <div className="min-h-dvh bg-[#08182f]">
    <div className="min-[480px]:hidden"><EduSA /></div>
    <main className="mx-auto hidden min-h-dvh max-w-5xl flex-col items-center gap-4 px-5 py-5 min-[480px]:flex">
      <div className="flex w-full max-w-[414px] flex-wrap items-center justify-between gap-2 text-sm font-bold text-white">
        <a className="inline-flex min-h-11 items-center text-[#ffda83] underline" href="/">← Back to website</a>
        <span>Mobile preview</span>
      </div>
      <iframe title="EduSA mobile app" src="/mobile/app" className="h-[calc(100dvh-104px)] min-h-[420px] w-full max-w-[414px] rounded-[2rem] border-4 border-slate-500 bg-white shadow-2xl" />
    </main>
  </div>
}
