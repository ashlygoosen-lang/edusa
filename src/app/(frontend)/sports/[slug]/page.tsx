import {notFound} from 'next/navigation'
import {allSports} from '../../web/sports'
import {getSport} from '../sport-data'
import SportExperience from './SportExperience'

export const dynamicParams=false
export function generateStaticParams(){return allSports.map(s=>({slug:s.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const sport=getSport((await params).slug);return {title:sport?`${sport.name} | EduSA Sports Academy`:'Sport not found'}}
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const sport=getSport((await params).slug)
 if(!sport)notFound()
 return <div className="edusa-web min-h-screen bg-[#F7F9FC] text-[#34445A]"><header className="bg-[#142B4A] text-white"><div className="mx-auto flex max-w-6xl justify-between gap-2 px-5 py-3"><a className="inline-flex min-h-11 items-center font-bold text-[#e8c97d]" href="/sports">← All sports</a><a className="inline-flex min-h-11 items-center font-bold" href="/">EduSA website</a></div></header><section className="bg-[#EAF1F8]"><div className="mx-auto max-w-6xl px-5 py-12"><p className="text-sm font-bold tracking-widest text-[#765719]">{sport.category.toUpperCase()}</p><h1 className="mt-2 text-4xl font-extrabold text-[#142B4A] sm:text-6xl">{sport.name}</h1><p className="mt-4 max-w-2xl text-lg">Learn the foundations of {sport.name.toLowerCase()} in a {sport.setting}. The main objective is to {sport.objective}.</p><p className="mt-3 text-sm">Provisional learning page · Governing federation and rules require expert verification</p></div></section><SportExperience sport={sport}/></div>
}
