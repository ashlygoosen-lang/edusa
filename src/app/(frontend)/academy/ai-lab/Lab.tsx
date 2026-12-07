'use client'

import { useState, useTransition } from 'react'
import { testClassifier } from './actions'

const examples=[['tomato','Red tomato','Fruit'],['mango','Yellow mango','Fruit'],['cup','Red cup','Object'],['ball','Yellow ball','Object']]
const lessons=[
 ['Meet your model','A classifier sorts examples into groups. Here the groups are “fruit” and “object”. You choose labelled examples for the model to learn from.'],
 ['Train and test','Training examples help the model learn a pattern. Test examples are different: use them to see how the pattern works on things the model has never seen.'],
 ['Notice mistakes','A model that only sees colour can confuse a tomato with a pencil. Even more examples won’t let it see a feature it was never given. Try shape or texture as a next step.'],
]
const card='rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7'
export default function Lab(){
 const [lesson,L]=useState(0),[ids,I]=useState(['tomato','ball']),[pending,start]=useTransition()
 const [result,R]=useState<Awaited<ReturnType<typeof testClassifier>>|{error:string}|null>(null)
 return <main className="min-h-screen bg-[#f4f7fb] text-[#102440]">
  <div className="bg-[#08182f] text-white"><div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-5 py-4"><a className="inline-flex min-h-11 items-center font-bold text-amber-200 underline" href="/academy">← Africa Development Academy</a><a href="/" className="inline-flex min-h-11 items-center font-bold">EduSA website ↗</a></div></div>
  <section className="bg-gradient-to-br from-[#102440] to-[#11534b] text-white"><div className="mx-auto max-w-6xl px-5 py-12"><p className="text-sm font-extrabold tracking-widest text-amber-200">AFRICA DEVELOPMENT ACADEMY · BEGINNER LAB</p><h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-6xl">Build your first AI model</h1><p className="mt-4 max-w-xl text-lg">Can a computer tell a mango from a toy? Pick examples, test your model, and find out what it misses.</p><p className="mt-3 text-sm">10-minute activity · No account, photos or personal details needed</p></div></section>
  <div className="mx-auto grid max-w-6xl gap-5 px-5 py-8 lg:grid-cols-[1fr_1.6fr]">
   <section className={`${card} h-fit`}><h2 className="text-xl font-extrabold">Learn the basics</h2><div className="mt-4 grid gap-2">{lessons.map(([title],i)=><button key={title} aria-pressed={lesson===i} onClick={()=>L(i)} className="min-h-11 rounded-xl border border-slate-200 px-3 text-left text-sm font-bold aria-pressed:bg-amber-100">{i+1}. {title}</button>)}</div><h3 className="mt-5 font-extrabold">{lessons[lesson][0]}</h3><p className="mt-2 leading-relaxed">{lessons[lesson][1]}</p></section>
   <section className={card}><h2 className="text-2xl font-extrabold">Try it: Fruit or object?</h2><p className="mt-2 text-sm">Choose training examples. This model sees only colour, not the name of the item.</p>
    <form className="mt-5" onSubmit={e=>{e.preventDefault();start(async()=>{try{R(await testClassifier(ids))}catch{R({error:'Could not reach the lab. Check your connection and try again.'})}})}}>
     <fieldset disabled={pending}><legend className="font-bold">Training examples</legend><div className="mt-2 grid gap-2 sm:grid-cols-2">{examples.map(([id,name,label])=><label className="flex min-h-14 items-center gap-3 rounded-xl border border-slate-200 px-3" key={id}><input type="checkbox" checked={ids.includes(id)} onChange={()=>{I(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);R(null)}}/><span><strong className="block text-sm">{name}</strong><span className="text-sm text-slate-600">{label}</span></span></label>)}</div></fieldset>
     <button disabled={pending} className="mt-4 min-h-11 rounded-xl bg-[#102440] px-4 text-sm font-bold text-white disabled:opacity-60">{pending?'Testing…':'Train and test model →'}</button>
    </form>
    <div className="mt-5" aria-live="polite">{result&&('error' in result?<p className="rounded-xl bg-amber-100 p-4 text-sm font-bold">{result.error}</p>:<div className="rounded-xl bg-slate-100 p-4"><h3 className="font-extrabold">{result.score} of {result.total} correct · {result.unsure} unsure</h3><ul className="my-3 grid gap-2">{result.rows.map(r=><li key={r.name} className="rounded-lg bg-white p-3 text-sm"><strong>{r.name}</strong><span className="block">Model: {r.prediction} · Actual: {r.actual}</span></li>)}</ul><p className="text-sm"><strong>Try next:</strong> Choose all four examples and test again. Why might the model now say “Unsure”? What could you measure besides colour?</p></div>)}</div>
    <p className="mt-4 text-sm text-slate-600">This is a simple learning model, not a chatbot. Your example choices are processed by the EduSA server to calculate the result; the lab does not save them.</p>
   </section>
  </div>
 </main>
}
