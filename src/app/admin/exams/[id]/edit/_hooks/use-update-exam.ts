import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getSession } from 'next-auth/react'
import { toast } from 'sonner'

type UpdateExamInput = {
    title: string
    description: string
    image: string
    duration: number
    diplomaId: string
}

export default function useUpdateExam(id: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (data: UpdateExamInput) => {
            const session = await getSession()
            const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/exams/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${session?.token ?? ''}`,
                },
                body: JSON.stringify(data),
            })
            const json = await res.json()
            if (!res.ok) throw new Error(json.message || 'Failed to update exam')
            return json.exam
        },
        onSuccess: () => {
            toast.success('Exam updated successfully')
            queryClient.invalidateQueries({ queryKey: ['exams'] })
            queryClient.invalidateQueries({ queryKey: ['exam', id] })
        },
        onError: (err: Error) => toast.error(err.message),
    })
}