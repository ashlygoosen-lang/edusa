'use client'

import { useEffect, useState } from 'react'

export const topics = [
  { name:'Quadratic equations', objective:'Factor a monic quadratic and use the zero-product rule.', notes:['A monic quadratic has a leading coefficient of 1.','For x² − 5x + 6, find two numbers with product 6 and sum −5: −2 and −3.','Then (x − 2)(x − 3) = 0, so x = 2 or x = 3.'], prompt:'Solve x² − 7x + 12 = 0. Explain why each factor can be set equal to zero.', question:'Which pair solves x² − 8x + 15 = 0?', options:['3 and 5','−3 and −5','1 and 15'], answer:'3 and 5', feedback:'The factors are (x − 3) and (x − 5). A product is zero when at least one factor is zero.', mock:'Enter the smaller root of x² − 9x + 20 = 0.', expected:'4', solution:'(x − 4)(x − 5) = 0, so the smaller root is 4.' },
  { name:'Arithmetic sequences', objective:'Identify the common difference and calculate a term.', notes:['An arithmetic sequence changes by a constant difference d.','The nth term is aₙ = a₁ + (n − 1)d.','For 4, 7, 10, …, d = 3 and a₁₀ = 4 + 9(3) = 31.'], prompt:'Find the 15th term of 6, 10, 14, … and show your substitution.', question:'What is the sixth term of 2, 7, 12, …?', options:['22','27','32'], answer:'27', feedback:'The common difference is 5. Apply a₆ = 2 + (6 − 1) × 5 = 27.', mock:'Enter the eighth term of 5, 8, 11, …', expected:'26', solution:'a₈ = 5 + 7 × 3 = 26.' },
]
const action='inline-flex min-h-11 items-center rounded-xl bg-[#102440] px-4 py-2 text-sm font-bold text-white disabled:opacity-50'
const secondary='inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold disabled:opacity-50'
const field='mt-2 w-full rounded-xl border border-slate-300 p-3'
const download=(title:string,lines:string[])=>`data:text/plain;charset=utf-8,${encodeURIComponent(`EduSA demonstration · ${title}\n\n${lines.join('\n\n')}`)}`

export function TopicClassroom({index,section,go,record}:{index:number;section:string;go:(v:string)=>void;record:(score:number)=>void}) {
  const t=topics[index]
  const [step,setStep]=useState(0)
  const [completed,complete]=useState(false)
  const [bookmarked,bookmark]=useState(false)
  const [revised,revise]=useState(false)
  const [choice,choose]=useState('')
  const [result,setResult]=useState(false)
  const [draft,setDraft]=useState('')
  const [file,setFile]=useState('')
  const [status,setStatus]=useState('')
  const [mock,setMock]=useState('')
  const [end,setEnd]=useState(0)
  const [remaining,setRemaining]=useState(120)
  const [mark,setMark]=useState<number|null>(null)
  useEffect(()=>{
    if (!end || section!=='Mock exams') return
    const timer=window.setInterval(()=>setRemaining(Math.max(0,Math.ceil((end-Date.now())/1000))),250)
    return ()=>window.clearInterval(timer)
  },[end,section])
  const next=(label:string,dest:string)=><button className={action} onClick={()=>go(dest)}>{label} →</button>
  return <div>
    <p className="text-sm font-bold text-[#725019]">DEMO CLASSROOM · TOPIC {index+1}</p>
    <h2 className="mt-1 text-2xl font-extrabold">{t.name}</h2>
    <div className="mt-3 flex flex-wrap gap-2 text-sm">{[completed&&'Lesson completed',revised&&'Revision completed',status==='Submitted'&&'Assignment submitted'].filter(Boolean).map(s=><span key={String(s)} className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-950">{s}</span>)}</div>
    {section==='Lessons'&&<div className="mt-4 space-y-4">
      <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-full bg-amber-100 font-extrabold" aria-hidden="true">NM</span><div><p className="font-bold">Ms N. Mokoena</p><p className="text-sm text-slate-600">Demo educator · 3-minute guided lesson</p></div></div>
      <p className="text-sm">“I’ll show you the steps, then you’ll try a similar problem on your own.”</p>
      <p className="text-sm"><strong>Learning objective:</strong> {t.objective}</p>
      <div className="rounded-2xl bg-[#102440] p-5 text-white"><p className="text-sm font-bold text-amber-200">EXPLANATION {step+1} / {t.notes.length}</p><p className="mt-2 text-lg" aria-live="polite">{t.notes[step]}</p></div>
      <div className="flex flex-wrap gap-2"><button className={secondary} disabled={step===0} onClick={()=>setStep(step-1)}>Previous</button><button className={secondary} disabled={step===t.notes.length-1} onClick={()=>setStep(step+1)}>Next step</button><button className={secondary} aria-pressed={completed} onClick={()=>complete(!completed)}>{completed?'Undo completion':'Mark lesson complete'}</button>{next('Read study notes','Study notes')}</div>
    </div>}
    {section==='Study notes'&&<div className="mt-4 space-y-4"><ol className="list-decimal space-y-2 pl-5">{t.notes.map(n=><li key={n}>{n}</li>)}</ol><div className="flex flex-wrap gap-2"><a className={secondary} download={`${t.name}.txt`} href={download(t.name,t.notes)}>Download notes</a>{next('Start topic exercises','Practice test')}</div></div>}
    {section==='Practice test'&&<form className="mt-4 space-y-4" onSubmit={e=>{e.preventDefault();if(choice&&!result){setResult(true);record(choice===t.answer?100:0)}}}><fieldset disabled={result}><legend className="mb-3 font-bold">{t.question} · 1 mark</legend>{t.options.map(o=><label key={o} className="flex min-h-11 items-center gap-3 rounded-xl border border-slate-200 px-3"><input type="radio" name="topic-answer" checked={choice===o} onChange={()=>choose(o)} required/>{o}</label>)}</fieldset>
      {result?<><div className="rounded-xl bg-slate-100 p-4" role="status"><strong>{choice===t.answer?'1 / 1 · 100%':'0 / 1 · 0%'}</strong><p className="mt-1 text-sm">Your answer: {choice}. Correct answer: {t.answer}.</p><p className="text-sm">{t.feedback}</p></div><div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>{choose('');setResult(false)}}>Try again</button>{next('Continue to revision','Exam preparation')}</div></>:<button className={action}>Mark exercise</button>}
    </form>}
    {section==='Exam preparation'&&<div className="mt-4 space-y-4"><details className="rounded-xl bg-slate-100 p-4"><summary className="min-h-11 cursor-pointer font-bold">Flashcard · {t.question}</summary><p className="text-sm">{t.feedback}</p></details><label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={revised} onChange={e=>revise(e.target.checked)}/>I reviewed this topic and its worked example</label><progress className="w-full accent-emerald-700" aria-label="Topic revision progress" value={Number(revised)} max={1}/><div className="flex flex-wrap gap-2"><button className={secondary} aria-pressed={bookmarked} onClick={()=>bookmark(!bookmarked)}>{bookmarked?'Remove revision bookmark':'Bookmark for revision'}</button>{next('Open assignment','Assignments')}</div></div>}
    {section==='Assignments'&&<form className="mt-4 space-y-3" onSubmit={e=>{e.preventDefault();if(draft.trim()||file)setStatus('Submitted')}}><p className="text-sm font-bold">Mathematics · Ms N. Mokoena · 4 marks</p><p>{t.prompt}</p><p className="text-sm text-slate-600">Demo submission only. Files are not uploaded or sent to a teacher.</p><label className="block text-sm font-bold">Your working<textarea className={field} rows={4} value={draft} onChange={e=>{setDraft(e.target.value);setStatus('')}} maxLength={4000}/></label><label className="block text-sm font-bold">Select supporting document<input className="mt-2 block min-h-11 w-full text-sm" type="file" accept=".pdf,.doc,.docx,image/*" onChange={e=>{setFile(e.target.files?.[0]?.name??'');setStatus('')}}/></label>{file&&<p className="break-all text-sm">Selected locally: {file}</p>}<p role="status" className="text-sm font-bold">{status==='Submitted'?'Submitted in this preview · not sent for marking':status==='Draft'?'Draft saved in this session':'Not submitted'}</p><div className="flex flex-wrap gap-2"><button type="button" className={secondary} disabled={!draft.trim()&&!file} onClick={()=>setStatus('Draft')}>Save draft</button><button className={action} disabled={(!draft.trim()&&!file)||status==='Submitted'}>Submit demo assignment</button></div>{status==='Submitted'&&next('Open past papers','Past papers')}</form>}
    {section==='Mock exams'&&<div className="mt-4 space-y-4"><p className="text-sm">Two minutes · one calculation · 1 mark · demo pass threshold 50%.</p>{end===0?<button className={action} onClick={()=>{setRemaining(120);setEnd(Date.now()+120000)}}>Start timed mock</button>:mark===null?<form onSubmit={e=>{e.preventDefault();const score=remaining>0&&mock.trim()===t.expected?100:0;setMark(score);record(score);setEnd(0)}}><p className="mb-3 font-bold" role="timer">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')} remaining</p><label className="block text-sm font-bold">{t.mock}<input className={field} inputMode="numeric" disabled={!remaining} value={mock} onChange={e=>setMock(e.target.value)}/></label><button className={`${action} mt-3`}>{remaining?'Submit mock':'View expired attempt'}</button></form>:null}{mark!==null&&<div className="space-y-3 rounded-xl bg-slate-100 p-4"><strong>{mark===100?'1 / 1 · 100% · Pass':'0 / 1 · 0% · Not passed'}</strong><p className="text-sm">{t.solution}</p><p className="text-sm"><strong>Recommended next step:</strong> {mark===100?'Try the next topic or attempt a full past paper.':'Revisit the worked example and retry the topic exercise.'}</p><div className="flex flex-wrap gap-2">{next('Return to revision','Exam preparation')}<button className={secondary} onClick={()=>{setMock('');setMark(null);setEnd(0)}}>Reset mock</button></div></div>}</div>}
  </div>
}
