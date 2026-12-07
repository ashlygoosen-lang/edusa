import {useState} from 'react'
import {sportSlug,sports} from './sports'

export function SportsMenu(){
 const [query,Q]=useState('')
 const matches=sports.map(g=>({...g,names:g.names.filter(n=>`${n} ${g.category}`.toLowerCase().includes(query.trim().toLowerCase()))})).filter(g=>g.names.length)
 return <details className="group relative z-20">
   <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-2 font-bold hover:bg-[#EAF1F8] [&::-webkit-details-marker]:hidden">Sports <span aria-hidden="true">▾</span></summary>
   <div className="absolute left-0 top-full max-h-[min(70dvh,34rem)] w-[min(36rem,calc(100vw-3rem))] overflow-auto rounded-xl border border-slate-200 bg-[#F7F9FC] p-3 text-[#142B4A] shadow-xl">
    <label className="block text-sm font-bold">Find a sport<input type="search" value={query} onChange={e=>Q(e.target.value)} className="my-1 block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2" placeholder="e.g. rugby or swimming"/></label>
    <p aria-live="polite" className="py-2 text-sm text-[#34445A]">{matches.reduce((sum,g)=>sum+g.names.length,0)} matches · Worldwide directory</p>
    {matches.map(g=><section key={g.category} className="mb-2 rounded-lg bg-white px-2 py-2"><h2 className="text-sm font-extrabold">{g.category}</h2><ul className="mt-1 grid grid-cols-2 gap-x-2">{g.names.map(n=><li key={n}><a className="inline-flex min-h-11 items-center break-words py-1 text-sm font-medium underline-offset-2 hover:underline" href={`/sports/${sportSlug(n)}`}>{n}</a></li>)}</ul></section>)}
    {!matches.length&&<p className="py-2 text-sm">No sports match. Try a different name or category.</p>}
   </div>
 </details>
}
