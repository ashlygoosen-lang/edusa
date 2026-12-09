'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { AfricaStory } from './AfricaStory'
import { GradeGuide } from './GradeGuide'
import { SportsMenu } from './SportsMenu'
import { Icon, levels, catalogue } from '../EduSA'
import { Workspace } from '../Workspace'

const gold='inline-flex min-h-11 items-center justify-center rounded-xl bg-[#f4ca70] px-5 py-2 text-sm font-extrabold text-[#0a1a32] hover:bg-amber-300'
const outline='inline-flex min-h-11 items-center justify-center rounded-xl border border-current px-4 py-2 text-sm font-bold'
const card='rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'
const roles=['Learner','Teacher','Parent','Administrator']
const phases=['Foundation phase','Intermediate phase','Senior phase','Further education','Post-school']
const colors=['bg-amber-100 text-amber-900','bg-sky-100 text-sky-900','bg-emerald-100 text-emerald-900','bg-violet-100 text-violet-900','bg-indigo-100 text-indigo-900']
const navItem='inline-flex min-h-11 items-center rounded-lg px-2 hover:bg-[#EAF1F8]'
type LessonDraft={title:string;video:string;exercise:string;assignment:string;published:boolean}

export default function WebEdition(){
  const [screen,S]=useState('Public')
  const [role,R]=useState('Learner')
  const [level,L]=useState(12)
  const [enrol,E]=useState(12)
  const [subject,U]=useState('')
  const [tab,T]=useState('')
  const [query,Q]=useState('')
  const [filter,F]=useState('All')
  const [scores,A]=useState<{title:string;score:number}[]>([])
  const [saved,B]=useState(false)
  const [session,H]=useState(false)
  const [drafts,D]=useState<LessonDraft[]>([])
  const [feedback,G]=useState('')
  const [marked,M]=useState('')
  const root=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(screen!=='Public'||!root.current||!('IntersectionObserver' in window))return
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting){
        entry.target.classList.add('edusa-arrived')
        observer.unobserve(entry.target)
      }
    },{rootMargin:'0px 0px -32px 0px'})
    root.current.querySelectorAll('main > div > section, #levels button[class*="shadow-sm"], #resources button').forEach(el=>observer.observe(el))
    return ()=>observer.disconnect()
  },[screen,filter,query])
  const go=(s:string)=>{S(s);window.scrollTo(0,0)}
  const open=(i:number,s='',t='')=>{if(session&&role==='Learner'&&i!==enrol)return;L(i);U(s);T(t);go(!s&&!t&&i<13&&screen==='Public'?'Grade guide':'Workspace')}
  const papers=()=>open(session&&role==='Learner'?enrol:12,session&&role==='Learner'&&!catalogue(enrol).includes('Mathematics')?catalogue(enrol)[0]:'Mathematics','Past papers')
  const visible=levels.filter(l=>(!session||role!=='Learner'||l.i===enrol)&&(filter==='All'||(filter==='School'?l.i<13:l.i>=13))&&`${l.name} ${catalogue(l.i).join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <div ref={root} id="home" className="edusa-web edusa-public-shell min-h-screen bg-[#F7F9FC] text-[#34445A]">
    <header className="border-b border-white/15 bg-[#08182f] text-white"><div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-5 py-4 lg:px-9">
      <button className="flex min-h-11 items-center gap-3" onClick={()=>go('Public')}><span className="grid size-11 place-items-center rounded-xl bg-[#f4ca70] text-[#08182f]"><Icon n={7}/></span><span className="text-2xl font-extrabold">Edu<span className="text-[#f4ca70]">SA</span></span><span className="rounded-full border border-white/30 px-2 py-1 text-xs font-bold">WEB</span></button>
      {screen==='Public'&&<nav aria-label="Public navigation" className="order-3 flex w-full flex-wrap gap-x-2 text-sm font-semibold lg:order-none lg:w-auto">
        <details className="group relative z-20" onKeyDown={e=>{if(e.key==='Escape'&&e.currentTarget.open){e.currentTarget.open=false;e.currentTarget.querySelector('summary')?.focus()}}}>
          <summary className={`${navItem} cursor-pointer list-none gap-2 [&::-webkit-details-marker]:hidden`}>About Us <span aria-hidden="true" className="group-open:rotate-180">▾</span></summary>
          <div className="absolute left-0 top-full w-[min(20rem,calc(100vw-3rem))] rounded-xl border border-slate-200 bg-white p-2 text-[#102440] shadow-lg">
            <a className={navItem} href="#about" onClick={e=>{const menu=e.currentTarget.closest('details');if(menu)menu.open=false}}>Who We Are</a>
            <details className="rounded-lg bg-[#EAF1F8] px-2">
              <summary className="min-h-11 cursor-pointer py-3">School Grades</summary>
              <div className="grid max-h-[40dvh] grid-cols-2 gap-1 overflow-auto">
            <a href="/preschool" className="min-h-11 whitespace-nowrap rounded-lg px-2 py-3 text-left hover:bg-amber-100">Preschool</a>
            {levels.filter(l=>l.i<13&&(!session||role!=='Learner'||l.i===enrol)).map(l=><button key={l.i} className="min-h-11 whitespace-nowrap rounded-lg px-2 text-left hover:bg-amber-100" onClick={()=>open(l.i)}>{l.name}</button>)}
            {session&&role==='Learner'&&enrol>=13&&<p className="col-span-2 p-2">No school grade is available for your enrolment.</p>}
              </div>
            </details>
            <div className="grid">{levels.slice(13).filter(l=>!session||role!=='Learner'||l.i===enrol).map(l=><button className={navItem} key={l.i} onClick={()=>open(l.i)}>{l.name}</button>)}</div>
            <a className={navItem} href="/matric">Grade 12 School Pilot</a>
          </div>
        </details>
        <a className={`${navItem} text-[#ffda83]`} href="/academy">Africa Development Academy</a>
        <SportsMenu/>
      </nav>}
      <a className={`${outline} text-[#ffda83] hover:bg-white/10`} href="/portal">Portal sign-in</a><a className={`${outline} text-[#ffda83] hover:bg-white/10`} href="/mobile">Mobile app ↗</a>
      <div className="flex flex-wrap items-center gap-2">{session?<><button className={gold} onClick={()=>go('Dashboard')}>Dashboard</button><button className="min-h-11 px-2 text-sm font-bold" onClick={()=>{H(false);A([]);B(false);D([]);G('');M('');go('Public')}}>Exit demo</button></>:<><button className="min-h-11 px-2 text-sm font-bold" onClick={()=>go('Login')}>Login</button><button className={gold} onClick={()=>go('Register')}>Get started</button></>}</div>
    </div></header>
    {screen==='Grade guide'?<GradeGuide level={level} back={()=>go('Public')} classroom={()=>go('Workspace')} subject={s=>{U(s);T('');go('Workspace')}}/>:screen==='Public'?<main>
      <section className="edusa-hero mx-auto grid max-w-[1360px] items-center gap-6 px-5 py-6 lg:grid-cols-[1.18fr_1fr] lg:px-10 lg:py-10"><div className="edusa-hero-photo relative order-last aspect-[16/10] overflow-hidden rounded-3xl bg-[#EAF1F8] lg:col-start-2 lg:row-start-1"><Image src="/edusa-hero.png" fill sizes="(min-width:1024px) 44vw, 95vw" alt="South African learners working together" className="object-cover object-right" onError={e=>{e.currentTarget.hidden=true}}/><span className="absolute bottom-4 left-4 rounded-full bg-[#142B4A] px-4 py-2 text-sm font-bold text-white">Learn. Practice. Achieve.</span></div>
        <div className="mx-auto max-w-[1360px] px-6 py-14 sm:py-20 lg:px-10"><p className="text-sm font-extrabold tracking-[.16em] text-[#ffda83]">ONE PLATFORM. A CONTINENT OF OPPORTUNITIES.</p><h1 className="mt-4 max-w-3xl text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">Education Without Boundaries. <span className="text-[#f4ca70]">Opportunities Without Limits.</span></h1><p className="mt-5 max-w-xl text-lg font-bold">Empowering Africa’s Next Generation Through Digital Education.</p><p className="mt-3 max-w-xl text-base leading-relaxed">EduSA brings learning resources, expert teaching, practical training and examination preparation together, from early childhood to university and career skills. Your education journey starts here.</p><div className="mt-7 flex flex-wrap gap-3"><button className={gold} onClick={()=>go(session?'Dashboard':'Login')}>Start learning →</button><a className={outline} href="#levels">Explore educational programmes</a></div><div className="mt-3 flex flex-wrap gap-x-5 text-sm font-bold"><button className="min-h-11 underline" onClick={()=>{R('Teacher');go('Register')}}>Join as a Teacher</button><a className="inline-flex min-h-11 items-center underline" href="#institutions">Register Your Institution</a><a className="inline-flex min-h-11 items-center underline" href="#resources">Access Learning Resources</a></div></div>
      </section>
      <div className="mx-auto max-w-[1360px] space-y-12 px-6 py-10 lg:px-10">
        <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-[#dce6f0] bg-[#EAF1F8] p-6 sm:p-9"><div><p className="text-sm font-bold tracking-widest text-[#34445A]">EDUSA · NEW LEARNING DIVISION</p><h2 className="mt-2 text-3xl font-extrabold text-[#142B4A]">Africa Development Academy</h2><p className="mt-2 max-w-xl">Educating Africa to build, create and compete with the world.</p></div><a href="/academy" className={gold}>Explore the Academy →</a></section>
        <section id="levels" className="scroll-mt-6"><p className="text-sm font-extrabold tracking-widest text-amber-900">EXPLORE THE CATALOGUE</p><div className="mt-2 flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Find your learning path</h2><p className="mt-2 text-sm text-slate-600">{session&&role==='Learner'?'Your demo account only shows its enrolled level.':'From your first classroom to your next career move.'}</p></div><label className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 sm:w-72"><Icon n={17} size={19}/><input className="min-w-0 flex-1 text-sm" aria-label="Search grades, subjects or programmes" placeholder="Search grades, subjects, programmes" value={query} onChange={e=>Q(e.target.value)}/></label></div>
          <div className="my-5 flex flex-wrap gap-2">{['All','School','Post-school'].map(f=><button key={f} className={`${outline} ${f===filter?'bg-[#102440] text-white':'bg-white'}`} aria-pressed={f===filter} onClick={()=>F(f)}>{f}</button>)}</div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">{(filter!=='Post-school'&&!query.trim())&&<a href="/preschool" className={`${card} flex min-h-32 flex-col items-start gap-2 text-left hover:border-amber-700`}><span className="grid size-11 place-items-center rounded-xl bg-rose-100 text-rose-900"><Icon n={0}/></span><strong>Preschool <span aria-hidden="true">↗</span></strong><span className="text-sm text-slate-600">Early childhood</span></a>}{visible.map(l=><button id={l.i>=13?['college','university','vocational'][l.i-13]:undefined} key={l.i} className={`${card} flex min-h-32 flex-col items-start gap-2 text-left hover:border-amber-700`} onClick={()=>open(l.i)}><span className={`grid size-11 place-items-center rounded-xl ${colors[l.phase]}`}><Icon n={l.i}/></span><strong>{l.name} <span aria-hidden="true">↗</span></strong><span className="text-sm text-slate-600">{phases[l.phase]}</span></button>)}</div>
          {!visible.length&&<p className={card}>No matching pathways. Try changing the search or filter.</p>}
          {query.trim()&&<div className="mt-4 flex flex-wrap gap-2">{visible.flatMap(l=>catalogue(l.i).filter(s=>s.toLowerCase().includes(query.trim().toLowerCase())).map(s=><button key={`${l.i}-${s}`} className={outline} onClick={()=>open(l.i,s)}>{l.name} · {s}</button>))}</div>}
        </section>
        <AfricaStory join={r=>{R(r);go('Register')}}/>
        <section id="resources"><h2 className="mb-4 text-3xl font-extrabold">Featured classrooms and resources</h2><div className="grid gap-3 sm:grid-cols-3">{[{i:12,s:'Mathematics',t:'Past papers',d:'Open the 2024 demonstration paper and marking guide.'},{i:9,s:'Natural Sciences',t:'Lessons',d:'Watch a captioned electric circuits lesson.'},{i:15,s:'Electrical Engineering',t:'Modules',d:'Work through a practical circuit fundamentals module.'}].filter(x=>!session||role!=='Learner'||x.i===enrol).map(x=><button key={x.i} className={`${card} text-left hover:border-amber-700`} onClick={()=>open(x.i,x.s,x.t)}><strong>{x.s} →</strong><span className="mt-2 block text-sm text-slate-600">{x.d}</span></button>)}</div></section>
        <section id="contact" className={card}><h2 className="text-2xl font-extrabold">Questions about EduSA</h2>{[['Are the sample papers official?','No. EduSA demonstration papers are labelled separately from the official DBE archive.'],['Can I use this as a school account?','Not yet. This web preview does not collect credentials or link real learner records.'],['Can I learn offline?','You can save the available demonstration paper and topic notes to your device. Full offline synchronisation is not enabled.']].map(([q,a])=><details className="mt-3 border-t border-slate-200 pt-2" key={q}><summary className="min-h-11 cursor-pointer font-bold">{q}</summary><p className="pb-3 text-sm">{a}</p></details>)}</section>
        <footer className="flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-5 text-sm"><strong>EduSA · Learn. Practice. Achieve.</strong><a className="inline-flex min-h-11 items-center underline" href="/mobile">Open the original mobile app ↗</a></footer>
      </div>
    </main>:['Login','Register','Forgot password'].includes(screen)?<main className="mx-auto max-w-lg px-5 py-12"><div className={`${card} space-y-4`}><p className="text-sm font-bold text-amber-900">EDUSA WEB · DEMONSTRATION</p><h1 className="text-3xl font-extrabold">{screen==='Login'?'Preview a portal':screen==='Register'?'Set up a demo profile':'Password recovery'}</h1><p className="text-sm text-slate-600">No account is created and no credentials are collected. Use fictional data only.</p>{screen!=='Forgot password'?<form className="space-y-4" onSubmit={e=>{e.preventDefault();H(true);go('Dashboard')}}><label className="block text-sm font-bold">Demo role<select value={role} onChange={e=>R(e.target.value)} className="mt-2 block min-h-11 w-full rounded-xl border border-slate-300 px-3">{roles.map(r=><option key={r}>{r}</option>)}</select></label>{role==='Learner'&&<label className="block text-sm font-bold">Enrolled level<select value={enrol} onChange={e=>E(Number(e.target.value))} className="mt-2 block min-h-11 w-full rounded-xl border border-slate-300 px-3">{levels.map(l=><option value={l.i} key={l.i}>{l.name}</option>)}</select></label>}<button className={gold}>Enter {role.toLowerCase()} demo →</button></form>:<p className="text-sm">Password recovery requires a connected web account service. There is no password to reset in this preview.</p>}<div className="flex flex-wrap gap-3"><button className={outline} onClick={()=>go(screen==='Login'?'Register':'Login')}>{screen==='Login'?'Register demo':'Back to login'}</button>{screen==='Login'&&<button className={outline} onClick={()=>go('Forgot password')}>Forgot password?</button>}</div></div></main>:
    <main className="mx-auto grid max-w-[1400px] gap-5 px-5 py-6 lg:grid-cols-[230px_minmax(0,1fr)] lg:px-9">
      <aside className={`${card} h-fit lg:sticky lg:top-5`}><p className="mb-3 text-sm font-extrabold text-amber-900">{session?role.toUpperCase():'GUEST'} WORKSPACE</p><nav aria-label="Workspace navigation" className="flex flex-wrap gap-1 lg:flex-col">{(session&&role!=='Learner'?['Dashboard','Public']:['Dashboard','My subjects','Past papers','Progress','My Learning','Public']).map(n=><button key={n} className={`min-h-11 rounded-xl px-3 text-left text-sm font-bold ${screen===n?'bg-amber-100':'hover:bg-slate-100'}`} onClick={()=>n==='My subjects'?open(session?enrol:12):n==='Past papers'?papers():go(n)}>{n==='Public'?'Public homepage':n}</button>)}</nav></aside>
      <div className="min-w-0">
        {['Workspace','Progress','My Learning'].includes(screen)?<Workspace key={`${level}-${subject}`} view={screen} level={level} subject={subject} tab={tab} setTab={T} select={U} scores={scores} saved={saved} setSaved={B} go={s=>go(s==='Home'?'Dashboard':s)} record={score=>A(v=>[...v,{title:subject,score}])} resume={papers}/>:<>
          <div className="rounded-3xl bg-gradient-to-br from-[#08182f] to-[#193957] p-7 text-white"><p className="text-sm font-extrabold tracking-widest text-[#f4ca70]">SESSION-ONLY DEMONSTRATION</p><h1 className="mt-2 text-3xl font-extrabold">{session?`${role} dashboard`:'Explore your learning workspace'}</h1><p className="mt-2 text-sm">No private or official records are shown.</p></div>
          {(!session||role==='Learner')&&<div className="mt-4 grid gap-3 sm:grid-cols-3">{[['Continue learning',levels[session?enrol:12].name,()=>open(session?enrol:12)],['Assessment results',`${scores.length} completed`,()=>go('Progress')],['Saved resources',saved?'1 saved paper':'No saved papers',()=>go('My Learning')]].map(([n,d,f])=><button key={String(n)} className={`${card} text-left hover:border-amber-700`} onClick={f as ()=>void}><strong className="block">{String(n)} →</strong><span className="text-sm text-slate-600">{String(d)}</span></button>)}</div>}
          {session&&role==='Teacher'&&<><form className={`${card} mt-4 space-y-3`} onSubmit={e=>{e.preventDefault();const form=e.currentTarget,data=new FormData(form),video=data.get('video') as File;D(v=>[...v,{title:String(data.get('topic')),video:video.name,exercise:String(data.get('exercise')),assignment:String(data.get('assignment')),published:false}]);form.reset()}}><h2 className="text-xl font-extrabold">Create topic · Mathematics</h2><p className="text-sm">Select a video locally and draft an exercise and assignment. Nothing is uploaded.</p>{[['topic','Topic title'],['exercise','Exercise question'],['assignment','Assignment instructions']].map(([n,l])=><label key={n} className="block text-sm font-bold">{l}<input className="mt-1 block min-h-11 w-full rounded-xl border border-slate-300 p-2" name={n} required maxLength={300}/></label>)}<label className="block text-sm font-bold">Video file<input type="file" name="video" accept="video/*" className="mt-1 block min-h-11 w-full"/></label><button className={gold}>Save topic draft</button></form>{drafts.map((d,i)=><article className={`${card} mt-3`} key={i}><h3 className="font-extrabold">{d.title}</h3><p className="my-2 break-words text-sm">{d.video||'No video selected'} · {d.published?'Published in demo':'Draft'}</p><details className="mb-2 text-sm"><summary className="min-h-11 cursor-pointer font-bold">Preview activities</summary><p>Exercise: {d.exercise}</p><p>Assignment: {d.assignment}</p></details><button className={outline} onClick={()=>D(v=>v.map((x,j)=>i===j?{...x,published:!x.published}:x))}>{d.published?'Unpublish demo':'Publish demo'}</button></article>)}
          <form className={`${card} mt-4 space-y-3`} onSubmit={e=>{e.preventDefault();const d=new FormData(e.currentTarget);M(`${d.get('mark')} / 4 · ${feedback}`)}}><h2 className="text-xl font-extrabold">Marking centre</h2><p className="text-sm">Fictional submission: “(x − 3)(x − 4) = 0, so x = 3 or 4.”</p><label className="block text-sm font-bold">Mark out of 4 <input required name="mark" type="number" min="0" max="4" className="min-h-11 rounded-lg border px-2"/></label><label className="block text-sm font-bold">Feedback<textarea required value={feedback} onChange={e=>G(e.target.value)} className="mt-1 block w-full rounded-xl border border-slate-300 p-2"/></label><button className={gold}>Return demo feedback</button>{marked&&<p role="status" className="break-words text-sm">Marked: {marked}</p>}</form></>}
          {session&&role==='Parent'&&<div className={`${card} mt-4`}><h2 className="text-xl font-extrabold">Linked learners</h2><p className="mt-2 text-sm">No real learner is linked. Academic reports and notifications require verified guardian access.</p><details className="mt-3"><summary className="min-h-11 cursor-pointer font-bold">View fictional academic report</summary><p className="text-sm">Demo learner · Mathematics · 3 of 4 topic exercises completed.</p><progress className="mt-2 w-full" value={3} max={4} aria-label="Fictional exercise progress"/></details></div>}
          {session&&role==='Administrator'&&<div className={`${card} mt-4 space-y-3`}><h2 className="text-xl font-extrabold">Content review preview</h2><p className="text-sm">This role preview cannot manage accounts or change Payload permissions.</p>{drafts.length?drafts.map((d,i)=><details key={i}><summary className="min-h-11 cursor-pointer font-bold">{d.title}</summary><p className="text-sm">{d.published?'Published in demo':'Draft'} · {d.exercise}</p></details>):<p className="text-sm">No demo topics in the review queue.</p>}</div>}
        </>}
      </div>
    </main>}
  </div>
}
