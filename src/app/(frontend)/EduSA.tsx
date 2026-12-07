'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { Workspace } from './Workspace'

const paths = [
  'M3 13h8v8H3z M13 13h8v8h-8z M8 3h8v8H8z',
  'M3 5h5l4 2 4-2h5v14h-5l-4 2-4-2H3z M12 7v14',
  'M4 8l3-2v12 M11 9c0-5 7-4 6 0l-6 8h7 M3 21h18',
  'M9 3h6 M10 3v7L4 20h16l-6-10V3 M7 16h10',
  'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0 M3 12h18 M12 3c-5 5-5 13 0 18 5-5 5-13 0-18',
  'M12 3c7 0 7 18 0 18S5 3 12 3Z M4 7c4-6 20 4 16 10S0 13 4 7Z M4 17C0 11 16 1 20 7S8 23 4 17Z',
  'M5 3h14v18H5z M8 7h8 M8 12h1m5 0h1m-7 4h1m5 0h1',
  'm2 9 10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 9v8',
  'm8 4 4-2 4 7-4 2z M13 11c6 0 7 9 0 9H5 M7 15h6 M4 22h16',
  'M5 4h14v11H5z M5 15l-3 5h20l-3-5',
  'm13 2-9 12h7l-1 8 10-12h-8z',
  'M4 4h15v5H4z M6 9h15v5H6z M3 14h16v6H3z',
  'M6 4h14v13H6a3 3 0 1 1 0-6h14 M6 17v4l3-2 3 2v-4',
  'M2 9l10-6 10 6H2z M5 10v8m5-8v8m4-8v8m5-8v8 M2 21h20',
  'M3 8l9-5 9 5 M4 10h16 M6 10v9m6-9v9m6-9v9 M3 21h18',
  'm3 21 11-11 M15 3a5 5 0 0 0 6 6l-3-2 2-4 M3 4l17 17',
  'M8 4h8v4l3 2v10H5V10l3-2z M9 14h6 M12 11v6',
  'M18 18l-4-4 M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0',
]
export function Icon({ n, size = 24 }: { n: number; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[n]} /></svg>
}
const phases = ['Foundation', 'Intermediate', 'Senior', 'FET', 'Post-school']
export const levels = Array.from({ length: 16 }, (_, i) => ({
  name: i < 13 ? `Grade ${i || 'R'}` : ['College', 'University', 'Vocational Skills'][i - 13],
  phase: i < 4 ? 0 : i < 7 ? 1 : i < 10 ? 2 : i < 13 ? 3 : 4,
  i,
}))
const palettes = ['bg-amber-100 text-amber-900','bg-orange-100 text-orange-900','bg-emerald-100 text-emerald-900','bg-sky-100 text-sky-900','bg-violet-100 text-violet-900','bg-teal-100 text-teal-900','bg-yellow-100 text-yellow-900','bg-indigo-100 text-indigo-900']
const subjects = [
  ['Home Language','Mathematics','Life Skills'],
  ['Home Language','First Additional Language','Mathematics','Natural Sciences and Technology','Social Sciences','Life Skills'],
  ['Mathematics','Natural Sciences','Social Sciences','Technology','Economic and Management Sciences','Life Orientation','Creative Arts','Home Language','First Additional Language'],
  ['Mathematics','Mathematical Literacy','Physical Sciences','Life Sciences','Accounting','Geography','History','Life Orientation','English Home Language','English First Additional Language','Afrikaans','Business Studies','Economics','Agricultural Sciences','Computer Applications Technology','Information Technology','Tourism','Consumer Studies','Engineering Graphics and Design','Visual Arts','Music','Dramatic Arts'],
]
const modules = [['Engineering Studies','Business Management','Financial Management','Marketing','Human Resource Management','Information Technology','Office Administration','Hospitality','Public Management','Education'],['Commerce','Engineering','Law','Health Sciences','Education','Humanities','Science','Information Technology','Agriculture','Social Sciences'],['Electrical Engineering','Plumbing','Welding','Automotive Mechanics','Construction','Carpentry','Hospitality','Hairdressing and Beauty','Fashion Design','Agriculture','Computer Skills','Digital Marketing','Graphic Design','Entrepreneurship','Renewable Energy']]
export const catalogue = (i: number) => i >= 13 ? modules[i-13] : i > 0 && i < 4 ? [...subjects[0], 'First Additional Language'] : subjects[levels[i].phase]
const slides = [
  { image: 'edusa-hero.png', tag: 'BUILT FOR SOUTH AFRICA', title: 'Your learning journey.', accent: 'From R to career.', copy: 'Explore subjects, practise with exam papers and check your answers with marking memos.', action: 'Explore learning paths' },
  { image: 'edusa-exams.png', tag: 'MATRIC EXAM PREP', title: 'Practise with purpose.', accent: 'Walk in prepared.', copy: 'Find the official Grade 12 past paper archive and use marking guidelines to check your work.', action: 'Browse Grade 12 papers' },
  { image: 'edusa-careers.png', tag: 'BEYOND THE CLASSROOM', title: 'Build practical skills.', accent: 'Find your next step.', copy: 'Explore sample modules across college, university and vocational training.', action: 'Explore post-school options' },
]
export default function App() {
  const [slide, setSlide] = useState(0)
  const [phase, setPhase] = useState(-1)
  const [query, setQuery] = useState('')
  const [view, setView] = useState('Home')
  const [level, setLevel] = useState(12)
  const [subject, setSubject] = useState('')
  const [tab, setTab] = useState('')
  const [scores, setScores] = useState<{title:string;score:number}[]>([])
  const [saved,setSaved] = useState(false)
  const search = useRef<HTMLInputElement>(null)
  const open = (i: number, t = 0) => {
    setLevel(i); setTab(t === 2 ? 'Memorandum' : t === 1 ? 'Past papers' : ''); setSubject(t ? 'Mathematics' : ''); setView('Workspace'); window.scrollTo(0,0)
  }
  const go = (name:string) => {setView(name); window.scrollTo(0,0)}
  const visible = levels.filter(l => (phase === -1 || phase === l.phase) && l.name.toLowerCase().includes(query.toLowerCase().trim()))
  return <div className="min-h-screen bg-[#f6f7fb] text-[#101e36]">
    <header className="border-b border-white/15 bg-[#08182f] text-white">
      <div className="mx-auto flex min-h-18 max-w-[1248px] items-center justify-between gap-4 px-5 lg:px-8">
        <button onClick={()=>go('Home')} className="flex items-center gap-3" aria-label="EduSA home"><span className="grid size-11 place-items-center rounded-xl bg-[#f5cb6a] text-[#08182f]"><Icon n={7}/></span><span className="text-[26px] font-extrabold tracking-tight">Edu<span className="text-[#f5cb6a]">SA</span></span></button>
        <span className="hidden text-sm font-semibold text-[#ffda83] sm:block">Learn. Practice. Achieve.</span>
        <button aria-label="Search catalogue" onClick={() => {go('Home');requestAnimationFrame(()=>search.current?.focus())}} className="grid size-11 place-items-center rounded-xl border border-white/25"><Icon n={17}/></button>
      </div>
    </header>
    <main className="mx-auto max-w-[1248px] px-5 pb-28 lg:px-8">
    {view==='Home' ? <>
      <section aria-label="Featured learning resources" aria-roledescription="carousel" className="relative mt-6 overflow-hidden rounded-[28px] bg-[#071a37] text-white shadow-xl shadow-slate-900/10">
        <h1 className="sr-only">EduSA learning hub</h1>
        <div aria-live="polite" className="flex motion-safe:transition-transform motion-safe:duration-500" style={{transform:`translateX(-${slide*100}%)`}}>
          {slides.map((s,i) => <article key={s.image} inert={slide!==i} aria-hidden={slide!==i} className="relative isolate w-full shrink-0 overflow-hidden bg-[#071a37] px-5 pb-16 pt-4 sm:px-10 sm:pt-5">
            <Image fill sizes="100vw" src={`/${s.image}`} alt="" onError={e => {e.currentTarget.style.display = 'none'}} className="absolute inset-0 -z-20 h-full w-full object-cover object-[70%_center] sm:object-[center_39%]"/>
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071a37] from-15% via-[#071a37]/95 via-65% to-[#071a37]/30 sm:via-44% sm:to-transparent"/>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#f5cb6a]/50 bg-[#071a37] px-3 py-1.5 text-xs font-bold tracking-[.14em] text-[#ffda83]"><span className="size-2 rounded-full bg-[#f5cb6a]"/>{s.tag}</p>
            <h2 className="mt-2 max-w-[600px] text-[clamp(1.5rem,3.1vw,2.5rem)] leading-[1.08] font-extrabold tracking-[-.045em]">{s.title}<br/><span className="text-[#f5cb6a]">{s.accent}</span></h2>
            <p className="sr-only">{s.copy}</p>
            {i===1 ? <button onClick={() => open(12,1)} className="mt-3 min-h-11 rounded-xl bg-[#f5cb6a] px-4 py-2 text-sm font-bold text-[#101e36]"> {s.action} →</button> : <a href="#pathways" onClick={() => {setPhase(i===2?4:-1);setQuery('')}} className="mt-3 inline-flex min-h-11 items-center gap-3 rounded-xl bg-[#f5cb6a] px-4 py-2 text-sm font-bold text-[#101e36]">{s.action} <span aria-hidden="true">↓</span></a>}
          </article>)}
        </div>
        <div className="absolute inset-x-5 bottom-2 flex items-center justify-between gap-1 border-t border-white/25 pt-1 sm:inset-x-10">
          <div className="flex items-center rounded-full bg-[#071a37]" aria-label="Choose a slide">{slides.map((s,i) => <button key={s.image} aria-label={`Slide ${i+1}: ${s.tag}`} aria-current={slide===i?'true':undefined} onClick={() => setSlide(i)} className="grid size-11 place-items-center rounded-full"><span className={`h-2 rounded-full ${slide===i?'w-7 bg-[#f5cb6a]':'w-2 bg-white/75'}`}/></button>)}</div>
          <div className="flex gap-2">{[-1,1].map(d => <button key={d} aria-label={d<0?'Previous slide':'Next slide'} onClick={() => setSlide(v => (v+d+slides.length)%slides.length)} className="size-11 rounded-full border border-white/50 bg-[#071a37] text-xl hover:bg-[#183455]">{d<0?'←':'→'}</button>)}</div>
        </div>
      </section>
      <div aria-label="Recommended starting points" className="mt-5 grid gap-2 sm:grid-cols-3">
        {[{level:12,subject:'Mathematics',title:'Matric exam prep',detail:'Grade 12 · Past papers',icon:12},{level:9,subject:'Natural Sciences',title:'Explore electric circuits',detail:'Grade 9 · Study notes',icon:5},{level:15,subject:'Electrical Engineering',title:'Build practical skills',detail:'Vocational · Modules',icon:15}].map((r,i)=><button key={r.title} onClick={()=>{open(r.level);setSubject(r.subject);setTab(['Past papers','Study notes','Modules'][i])}} className="flex min-h-16 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 text-left shadow-sm hover:border-amber-700"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-amber-100 text-amber-950"><Icon n={r.icon} size={21}/></span><span className="flex-1"><strong className="block text-sm">{r.title}</strong><span className="block text-sm text-slate-600">{r.detail}</span></span><span aria-hidden="true">→</span></button>)}
      </div>
      <section id="pathways" className="mt-8 scroll-mt-4">
        <p className="text-xs font-extrabold tracking-[.2em] text-[#725019]">THE LEARNING HUB</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Choose your learning path</h2><p className="mt-2 text-sm text-slate-600">Select a grade or pathway to explore its resources.</p></div>
          <label className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-slate-600 sm:w-60"><Icon n={17} size={19}/><input ref={search} value={query} onChange={e => setQuery(e.target.value)} placeholder="Search levels" aria-label="Search levels" className="min-w-0 flex-1 rounded text-sm"/></label>
        </div>
        <div className="my-5 flex flex-wrap gap-2" aria-label="Filter by phase">{['All levels', ...phases].map((p,i) => <button key={p} aria-pressed={phase === i-1} onClick={() => setPhase(i-1)} className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${phase===i-1?'border-[#102440] bg-[#102440] text-white':'border-slate-200 bg-white text-slate-700 hover:border-slate-500'}`}>{p}</button>)}</div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{visible.map(({name,phase,i}) => <button key={name} onClick={() => open(i)} className="group rounded-2xl border border-[#e1e6ef] bg-white p-4 text-left shadow-sm hover:border-[#a37826] hover:shadow-md motion-safe:transition-shadow sm:p-5"><span className="mb-4 flex items-start justify-between gap-2"><span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${palettes[i%8]}`}><Icon n={i} size={26}/></span><span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-700 group-hover:bg-amber-100">↗</span></span><strong className="block text-lg leading-tight tracking-tight">{name}</strong><span className="mt-1 block text-sm text-slate-600">{phases[phase]}{phase === 4 ? '' : ' phase'}</span></button>)}</div>
        {query.trim() && <div className="mt-4 grid gap-2 sm:grid-cols-3">{levels.filter(l=>phase===-1||phase===l.phase).flatMap(l=>catalogue(l.i).filter(s=>s.toLowerCase().includes(query.toLowerCase().trim())).map(s=><button key={`${l.i}-${s}`} className="min-h-11 rounded-xl border border-slate-200 bg-white px-4 py-2 text-left text-sm font-bold" onClick={()=>{open(l.i);setSubject(s)}}>{s} · {l.name} →</button>))}</div>}
      </section>
      <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-sm text-slate-600"><strong>EduSA · Learn. Practise. Achieve.</strong><span>South African learning prototype</span></footer>
    </> : <Workspace key={`${level}-${subject}`} {...{view,level,subject,tab,setTab,scores,saved,setSaved,go}} select={setSubject} record={(score)=>setScores(v=>[...v,{title:subject,score}])} resume={()=>open(12,1)}/>}
    </main>
    <nav aria-label="App navigation" className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white shadow-lg"><div className="mx-auto grid max-w-3xl grid-cols-5 gap-1 px-1 py-1">{['Home','My Learning','Past Papers','Progress','Profile'].map((n,i)=><button key={n} aria-current={view===n||(n==='Past Papers'&&tab==='Past papers'&&view==='Workspace')?'page':undefined} onClick={()=>i===2?open(12,1):go(n)} className="flex min-h-14 flex-col items-center justify-center rounded-xl px-1 text-center text-sm font-bold leading-tight text-slate-700 aria-[current=page]:bg-amber-100 aria-[current=page]:text-slate-950"><Icon n={[13,1,11,6,7][i]} size={19}/>{n}</button>)}</div></nav>
  </div>
}
