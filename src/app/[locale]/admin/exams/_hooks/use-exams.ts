import { useQuery } from '@tanstack/react-query'
import { getSession } from 'next-auth/react'

export type Exam = {
    id: string
    title: string
    description: string
    image: string
    duration: number
    questionsCount: number
    diplomaId: string
    diploma: { id: string; title: string }
    immutable: boolean
    createdAt: string
    updatedAt: string
}

export type ExamsResponse = {
    data: Exam[]
    metadata: {
        page: number
        limit: number
        total: number
        totalPages: number
    }
}

async function fetchExams(page: number, limit: number, search?: string, diplomaId?: string, immutable?: string): Promise<ExamsResponse> {
    const session = await getSession()
    const params = new URLSearchParams({ page: String(page), limit: String(limit) })
    if (search) params.append('search', search)
    if (diplomaId) params.append('diplomaId', diplomaId)
    if (immutable) params.append('immutable', immutable)

    const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/exams?${params}`, {
        headers: { Authorization: `Bearer ${session?.token ?? ''}` },
    })
    const json = await res.json()
    if (!res.ok) throw new Error(json.message || 'Failed to fetch exams')
    return json.payload
}

export default function useExams(page: number, limit = 20, search?: string, diplomaId?: string, immutable?: string) {
    return useQuery({
        queryKey: ['exams', page, limit, search, diplomaId, immutable],
        queryFn: () => fetchExams(page, limit, search, diplomaId, immutable),
    })
}