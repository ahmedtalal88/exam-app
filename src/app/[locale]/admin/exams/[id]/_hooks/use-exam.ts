import { useQuery } from '@tanstack/react-query'
import { getSession } from 'next-auth/react'
import { Exam } from '../../_hooks/use-exams'

async function fetchExam(id: string): Promise<Exam> {
    const session = await getSession()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/exams/${id}`, {
        headers: { Authorization: `Bearer ${session?.token ?? ''}` },
    })
    const json = await res.json()
    if (!res.ok) throw new Error(json.message || 'Failed to fetch exam')
    if (!json.payload?.exam) throw new Error('No exam data returned')
    return json.payload.exam as Exam
}
export default function useExam(id: string) {
    return useQuery({
        queryKey: ['exam', id],
        queryFn: () => fetchExam(id),
    })
}