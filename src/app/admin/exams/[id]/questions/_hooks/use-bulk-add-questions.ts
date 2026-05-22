import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getSession } from 'next-auth/react'
import { toast } from 'sonner'

type Question = { text: string; answers: Array<{ text: string; isCorrect: boolean }> }

export default function useBulkAddQuestions(examId: string) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (questions: Question[]) => {
            const session = await getSession()
            const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/questions/exam/${examId}/bulk`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${session?.token ?? ''}`,
                },
                body: JSON.stringify({ questions }),
            })

            const json = await res.json()
            if (!res.ok) throw new Error(json.message || 'Failed to create questions')
            return json.payload.questions
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-questions', examId] })
            queryClient.invalidateQueries({ queryKey: ['exam', examId] })
            toast.success('Questions created successfully')
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Failed to create questions')
        },
    })
}
