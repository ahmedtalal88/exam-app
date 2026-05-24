import { useQuery } from '@tanstack/react-query'
import { getSession } from 'next-auth/react'

export type Diploma = {
    id: string
    title: string
    description: string
    image: string
    immutable: boolean
    createdAt: string
    updatedAt: string
}

export type DiplomasResponse = {
    data: Diploma[]
    metadata: {
        page: number
        limit: number
        total: number
        totalPages: number
    }
}

async function fetchDiplomas(page: number, limit: number, search?: string, immutable?: string): Promise<DiplomasResponse> {
    const session = await getSession()
    const params = new URLSearchParams({ page: String(page), limit: String(limit) })
    if (search) params.append('search', search)
    if (immutable) params.append('immutable', immutable)


    const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/diplomas?${params}`, {
        headers: { Authorization: `Bearer ${session?.token ?? ''}` },
    })
    const json = await res.json()
    if (!res.ok) throw new Error(json.message || 'Failed to fetch diplomas')
    return json.payload
}

export default function useDiplomas(page: number, limit = 20, search?: string, immutable?: string) {
    return useQuery({
        queryKey: ['diplomas', page, limit, search, immutable],
        queryFn: () => fetchDiplomas(page, limit, search, immutable),
    })
}