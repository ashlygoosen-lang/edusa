'use server'

const samples = [
  { id:'tomato', color:'red', actual:'fruit' },
  { id:'mango', color:'yellow', actual:'fruit' },
  { id:'cup', color:'red', actual:'object' },
  { id:'ball', color:'yellow', actual:'object' },
] as const
const tests = [
  { name:'Red apple', color:'red', actual:'fruit' },
  { name:'Red pencil', color:'red', actual:'object' },
  { name:'Yellow banana', color:'yellow', actual:'fruit' },
  { name:'Yellow toy car', color:'yellow', actual:'object' },
] as const

export async function testClassifier(input: unknown) {
  if (!Array.isArray(input) || input.length < 2 || input.length > samples.length ||
    input.some(id => typeof id !== 'string' || !samples.some(s=>s.id===id)) ||
    new Set(input).size !== input.length) return {error:'Choose two to four different training examples.'} as const
  const selected=samples.filter(s=>input.includes(s.id))
  if(new Set(selected.map(s=>s.actual)).size<2) return {error:'Include both a fruit and an object so the model can learn both labels.'} as const
  const rows=tests.map(t=>{
    const matches=selected.filter(s=>s.color===t.color)
    const fruit=matches.filter(s=>s.actual==='fruit').length
    const object=matches.length-fruit
    const prediction=fruit===object?'Unsure':fruit>object?'fruit':'object'
    return {name:t.name,actual:t.actual,prediction,correct:prediction===t.actual}
  })
  const score=rows.filter(r=>r.correct).length
  return {rows,score,total:rows.length,unsure:rows.filter(r=>r.prediction==='Unsure').length} as const
}
