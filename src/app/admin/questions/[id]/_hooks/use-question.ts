import { useQuery } from '@tanstack/react-query'
import { getSession } from 'next-auth/react'

export type Question = {
    id: string
    text: string
    examId: string
    immutable: boolean
    createdAt: string
    updatedAt: string
    answers: { id: string; text: string; isCorrect: boolean }[]
    exam: { id: string; title: string }
}

async function fetchQuestion(id: string): Promise<Question> {
    const session = await getSession()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/questions/${id}`, {
        headers: { Authorization: `Bearer ${session?.token ?? ''}` },
    })
    const json = await res.json()
    if (!res.ok) throw new Error(json.message || 'Failed to fetch question')
    return json.payload.question
}

export default function useQuestion(id: string) {
    return useQuery({
        queryKey: ['question', id],
        queryFn: () => fetchQuestion(id),
    })
}