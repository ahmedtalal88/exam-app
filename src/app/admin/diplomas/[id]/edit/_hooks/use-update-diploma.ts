import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getSession } from 'next-auth/react'
import { toast } from 'sonner'

type UpdateDiplomaInput = {
    title: string
    description: string
    image: string
}

export default function useUpdateDiploma(id: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (data: UpdateDiplomaInput) => {
            const session = await getSession()
            const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/diplomas/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${session?.token ?? ''}`,
                },
                body: JSON.stringify(data),
            })
            const json = await res.json()
            if (!res.ok) throw new Error(json.message || 'Failed to update diploma')
            return json.payload?.diploma ?? json.diploma
        },
        onSuccess: () => {
            toast.success('Diploma updated successfully')
            queryClient.invalidateQueries({ queryKey: ['diplomas'] })
            queryClient.invalidateQueries({ queryKey: ['diploma', id] })
        },
        onError: (err: Error) => toast.error(err.message),
    })
}