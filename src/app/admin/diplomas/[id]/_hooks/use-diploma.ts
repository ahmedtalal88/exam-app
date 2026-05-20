import { useQuery } from '@tanstack/react-query'
import { getSession } from 'next-auth/react'
import { Diploma } from '../../_hooks/use-diplomas'

async function fetchDiploma(id: string): Promise<Diploma> {
    const session = await getSession()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/diplomas/${id}`, {
        headers: { Authorization: `Bearer ${session?.token ?? ''}` },
    })
    const json = await res.json()
    console.log(json)
    if (!res.ok) throw new Error(json.message || 'Failed to fetch diploma')
    return json.payload.diploma
}

export default function useDiploma(id: string) {
    return useQuery({
        queryKey: ['diploma', id],
        queryFn: () => fetchDiploma(id),
    })
}