import { useQuery } from "@tanstack/react-query";
import { getSession } from "next-auth/react";

export interface Analytics {
    questionId: string;
    questionText: string;
    selectedAnswer: { id: string; text: string } | null;
    isCorrect: boolean;
    correctAnswer: { id: string; text: string };
}

export interface Submission {
    id: string;
    examId: string;
    examTitle: string;
    score: number;
    totalQuestions: number;
    correctAnswers: number;
    wrongAnswers: number;
    startedAt: string;
    submittedAt: string;
}

export default function useSubmission(submissionId: string) {
    return useQuery<{ submission: Submission; analytics: Analytics[] }>({
        queryKey: ['submission', submissionId],
        queryFn: async () => {
            const session = await getSession();
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API}/api/submissions/${submissionId}`,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session?.token ?? ''}`,
                    },
                }
            );
            const payload = await response.json();
            if (!response.ok) throw new Error('Failed to fetch submission');
            return payload.payload;
        },
    });
}