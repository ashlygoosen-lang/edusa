'use client'

import {useState} from 'react'

const areas=[
 ['Language and stories','Build listening, vocabulary and confidence through conversation, songs, rhymes and picture stories.'],
 ['Early mathematics','Explore counting, sorting, patterns, shape, position and comparison with familiar objects.'],
 ['Movement and wellbeing','Develop coordination, body awareness and safe routines through active play.'],
 ['Creative expression','Experiment with drawing, music, movement, construction and imaginative play.'],
 ['Exploring the world','Observe plants, animals, weather, family, community and everyday materials.'],
 ['Social and emotional growth','Practise taking turns, expressing feelings, solving small conflicts and asking trusted adults for help.'],
]
const activities=[
 ['Sort and count','Collect safe household objects, sort them by one feature, count each group, then sort in a different way.'],
 ['Tell the story','Choose three pictures. Put them in an order and tell a story with a beginning, middle and end.'],
 ['Move and describe','Make a safe movement path: step over, move around, stand beside and finish behind a marker.'],
]
export default function Preschool(){
 const [activity,A]=useState(0),[done,D]=useState(false)
 return <main className="min-h-screen bg-[#F7F9FC] text-[#34445A]">
  <header className="bg-white text-[#142B4A]"><div className="mx-auto flex max-w-6xl justify-between gap-3 px-5 py-3"><a className="inline-flex min-h-11 items-center font-bold underline" href="/">← EduSA website</a><a className="inline-flex min-h-11 items-center font-bold" href="/mobile">Mobile app ↗</a></div></header>
  <section className="bg-[#EAF1F8]"><div className="mx-auto max-w-6xl px-5 py-12 sm:py-16"><p className="text-sm font-extrabold tracking-widest text-[#765719]">EARLY CHILDHOOD LEARNING</p><h1 className="mt-3 max-w-3xl text-4xl font-extrabold text-[#142B4A] sm:text-6xl">Preschool: learning through play</h1><p className="mt-4 max-w-2xl text-lg">A warm introduction to language, early mathematics, movement, creativity and social development through play and everyday experiences.</p></div></section>
  <div className="mx-auto max-w-6xl space-y-6 px-5 py-8"><section><h2 className="text-3xl font-extrabold text-[#142B4A]">Learning areas</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{areas.map(([t,d])=><article className="rounded-2xl border border-[#dce6ef] bg-white p-5" key={t}><h3 className="font-extrabold text-[#142B4A]">{t}</h3><p className="mt-2 text-sm">{d}</p></article>)}</div></section>
   <section className="rounded-3xl border border-[#dce6ef] bg-white p-5 sm:p-8"><h2 className="text-2xl font-extrabold text-[#142B4A]">Try a guided play activity</h2><div className="my-4 flex flex-wrap gap-2">{activities.map(([t],i)=><button key={t} aria-pressed={i===activity} onClick={()=>{A(i);D(false)}} className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-bold aria-pressed:bg-[#EAF1F8]">{t}</button>)}</div><h3 className="font-extrabold">{activities[activity][0]}</h3><p className="mt-2">{activities[activity][1]}</p><button className="mt-4 min-h-11 rounded-xl bg-[#142B4A] px-4 text-sm font-bold text-white" onClick={()=>D(!done)}>{done?'Mark as not finished':'We finished this activity'}</button>{done&&<p role="status" className="mt-3 text-sm font-bold text-emerald-800">Activity completed in this session.</p>}</section>
   <section className="rounded-2xl bg-[#EAF1F8] p-5"><h2 className="text-xl font-extrabold text-[#142B4A]">For families and educators</h2><p className="mt-2">Follow the child’s interests, keep activities short and playful, use home languages, and never force a child to complete an activity. This page is a general learning guide, not a diagnosis, assessment or complete official programme.</p></section>
  </div>
 </main>
}
