import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getSession } from 'next-auth/react'
import { toast } from 'sonner'

type Answer = { text: string; isCorrect: boolean }
type QuestionInput = { text: string; answers: Answer[] }

export default function useBulkAddQuestions(examId: string) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (questions: QuestionInput[]) => {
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
            if (!res.ok) throw new Error(json.message || 'Failed to add questions')
            return json
        },
        onSuccess: (data) => {
            toast.success(`${data.count} questions added successfully`)
            queryClient.invalidateQueries({ queryKey: ['admin-questions', examId] })
            queryClient.invalidateQueries({ queryKey: ['exam', examId] })
        },
        onError: (err: Error) => toast.error(err.message),
    })
}