import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getSession } from 'next-auth/react'
import { toast } from 'sonner'

type Answer = { text: string; isCorrect: boolean }

type UpdateQuestionInput = {
    text: string
    answers: Answer[]
}

export default function useUpdateQuestion(id: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (data: UpdateQuestionInput) => {
            const session = await getSession()
            const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/questions/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${session?.token ?? ''}`,
                },
                body: JSON.stringify(data),
            })
            const json = await res.json()
            if (!res.ok) throw new Error(json.message || 'Failed to update question')
            return json.payload?.question ?? json.question
        },
        onSuccess: () => {
            toast.success('Question updated successfully')
            queryClient.invalidateQueries({ queryKey: ['question', id] })
        },
        onError: (err: Error) => toast.error(err.message),
    })
}