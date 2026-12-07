import type { Metadata } from 'next'
import WebEdition from './WebEdition'

export const metadata: Metadata = { title: 'EduSA Web | Learn. Practice. Achieve.', description: 'Explore South African learning pathways from Grade R to career.' }
export default function Page() { return <WebEdition/> }
