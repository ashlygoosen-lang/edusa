const pillars = [
  ['Our vision','A Pan-African education ecosystem where geography does not determine the quality of education a learner can access.'],
  ['Our mission','Make quality education, academic support and career skills more accessible through digital learning and educator collaboration.'],
  ['Our belief','Every learner deserves an opportunity to learn, grow and succeed.'],
]
const stages = [
  ['Early childhood and primary','Build strong foundations with age-appropriate lessons, reading resources and interactive activities.'],
  ['Secondary education','Prepare for your future with structured lessons, assignments, revision and examination resources.'],
  ['College','Explore technical, vocational and academic programmes with structured modules and assessments.'],
  ['University','Advance your knowledge through lectures, module resources, assignments and research support.'],
  ['Vocational and technical skills','Develop industry-relevant skills through demonstrations and practical activities.'],
]
const features = [
  ['Teacher-led lessons','Topic-by-topic videos, explanations and worked examples.'],['Topic exercises','Practise and see marks, feedback and explanations.'],['Revision centre','Review summaries, flashcards and key concepts.'],['Assignments','Read instructions and try the demo submission flow.'],['Past examination papers','Prepare using available sample and official resources.'],['Memorandums and answers','Review marking guidelines and worked solutions.'],['Online examinations','Try topic tests and timed mock examinations.'],['Learning progress','See assessment results and suggested next steps.'],
]
const steps=[['Learn','Explore lessons and explanations.'],['Practise','Try exercises that apply what you learned.'],['Revise','Revisit notes and key topics.'],['Apply','Work on assignments and practical activities.'],['Assess','Try a test, past paper or mock exam.'],['Improve','Review feedback and focus your next study session.']]
const commitments=[
  ['Africa Is Our Home. The World Is Our Opportunity.','South Africa is our starting point. Our ambition is to support country-specific curricula, examination systems, local institutions and flexible qualifications across Africa.'],
  ['Learning in Languages That Connect Us.','Our long-term vision includes English, French, Portuguese, Arabic, Swahili, isiZulu, isiXhosa, Afrikaans, Yoruba, Hausa and Amharic. Availability depends on translated, quality-checked content.'],
  ['Education That Moves With You.','Use EduSA on a phone, tablet or computer. Selected sample resources can be downloaded today; low-data options and progress synchronisation are development priorities.'],
  ['Empowering Educators. Inspiring Generations.','Explore the teacher demo to draft lessons, exercises and assignments and practise marking. Live publishing and uploads are not enabled in this preview.'],
  ['Your Education Should Open Doors.','Explore pathways in business, engineering, technology, health, education, agriculture, finance and the creative industries. Accreditation depends on the institution and programme.'],
  ['Learning You Can Trust.','Our quality principles include curriculum relevance, accuracy, copyright compliance, privacy, accessibility and inclusion. Demonstration materials are labelled.'],
]
const faqs=[
  ['What is EduSA?','A digital platform designed to connect learners, educators, institutions and practical skills opportunities.'],
  ['Is EduSA only for South African learners?','South Africa is the starting market. The long-term vision is Pan-African.'],
  ['Which educational levels does EduSA support?','The catalogue covers school grades, college, university and vocational pathways. Resource availability varies.'],
  ['Can I access teacher-led lessons?','Selected classrooms have demonstration lessons, notes and exercises.'],
  ['Can I access past examination papers?','Grade 12 Mathematics includes a sample paper and a separate link to the official DBE archive.'],
  ['Can teachers upload their own lessons?','Teachers can preview local file selection and lesson drafting. Live uploads are not enabled.'],
  ['Can I use EduSA on my phone?','Yes. The website is responsive and the original mobile app is linked in the header.'],
  ['Will EduSA support different African languages?','Multilingual learning is a development goal. Availability will depend on reviewed translations.'],
  ['Are qualifications accredited?','Accreditation depends on the programme and awarding institution. Demo pathways do not confer qualifications.'],
  ['How do I join EduSA?','Use Get started to explore a demo role. Live registration is not yet available.'],
]
export function AfricaStory({join}:{join:(role:string)=>void}){
  return <>
    <section id="about" className="grid gap-6 rounded-3xl bg-[#102440] p-6 text-white lg:grid-cols-2 lg:p-10"><div><p className="text-sm font-bold tracking-widest text-amber-200">ABOUT EDUSA</p><h2 className="mt-2 text-3xl font-extrabold">Who We Are</h2><p className="mt-4 max-w-xl leading-relaxed">EduSA is committed to transforming access to learning across Africa. Education should not be restricted by geography, financial circumstances, language barriers or limited resources. We bring learners, educators and institutions together, from a child’s first classroom experience to higher education and practical career training.</p></div><dl className="grid gap-3">{pillars.map(([t,d])=><div key={t} className="rounded-xl border border-white/25 p-4"><dt className="font-bold text-amber-200">{t}</dt><dd className="mt-1 text-sm">{d}</dd></div>)}</dl></section>
    <section><h2 className="text-3xl font-extrabold">One Platform. Every Stage of Learning.</h2><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{stages.map(([t,d],i)=><article className="rounded-2xl border border-slate-200 bg-white p-5" key={t}><p className="text-sm font-bold text-amber-900">0{i+1}</p><h3 className="mt-2 font-extrabold">{t}</h3><p className="mt-2 text-sm text-slate-700">{d}</p></article>)}</div></section>
    <section><h2 className="text-3xl font-extrabold">Everything You Need to Learn in One Place.</h2><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{features.map(([t,d])=><article className="rounded-2xl border border-slate-200 bg-white p-5" key={t}><h3 className="font-extrabold">{t}</h3><p className="mt-2 text-sm text-slate-700">{d}</p></article>)}</div></section>
    <section className="rounded-3xl bg-amber-100 p-6 sm:p-8"><h2 className="text-3xl font-extrabold">Your Complete Learning Journey.</h2><ol className="mt-5 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">{steps.map(([t,d],i)=><li key={t}><p className="font-extrabold">{i+1}. {t}</p><p className="mt-1 text-sm">{d}</p></li>)}</ol></section>
    <section id="institutions"><h2 className="text-3xl font-extrabold">Education Connects Us All.</h2><p className="mt-3 max-w-3xl">EduSA is for learners, students, teachers, parents and guardians, schools, colleges, universities, businesses and training providers. Institution registration and partnerships are not yet available in this preview.</p><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{commitments.map(([t,d])=><article className="rounded-2xl border border-slate-200 bg-white p-5" key={t}><h3 className="font-extrabold">{t}</h3><p className="mt-2 text-sm text-slate-700">{d}</p></article>)}</div></section>
    <section id="faq"><h2 className="text-3xl font-extrabold">Frequently Asked Questions</h2><div className="mt-4 rounded-2xl border border-slate-200 bg-white px-5">{faqs.map(([q,a])=><details key={q} className="border-b border-slate-200 last:border-0"><summary className="min-h-11 cursor-pointer py-3 font-bold">{q}</summary><p className="pb-4 text-sm text-slate-700">{a}</p></details>)}</div></section>
    <section className="rounded-3xl bg-[#102440] p-6 text-white sm:p-10"><p className="text-sm font-bold text-amber-200">BE PART OF AFRICA’S EDUCATIONAL FUTURE</p><h2 className="mt-2 text-3xl font-extrabold">The Future of African Education Starts With Us.</h2><p className="mt-3 max-w-2xl">Every child deserves the opportunity to learn. Every student deserves the opportunity to progress. Together, we can connect African talent with educational opportunities.</p><div className="mt-5 flex flex-wrap gap-3">{[['Learner','Join EduSA today'],['Teacher','Join as a Teacher'],['Parent','Explore as a Parent']].map(([r,t])=><button key={r} className="min-h-11 rounded-xl bg-amber-200 px-4 py-2 text-sm font-bold text-[#102440]" onClick={()=>join(r)}>{t}</button>)}<a className="inline-flex min-h-11 items-center rounded-xl border border-white px-4 text-sm font-bold" href="#levels">Explore our learning platform</a></div></section>
  </>
}
