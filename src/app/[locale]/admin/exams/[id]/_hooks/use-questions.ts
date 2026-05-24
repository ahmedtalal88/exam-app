import { useQuery } from "@tanstack/react-query";
import { getSession } from "next-auth/react";

export interface Answer {
    id: string;
    text: string;
    isCorrect: boolean;
}

export interface Question {
    id: string;
    text: string;
    examId: string;
    answers: Answer[];
    exam: { id: string; title: string };
    immutable: boolean;
    createdAt: string;
    updatedAt: string;
}

export default function useQuestions(examId: string) {
    return useQuery<Question[]>({
        queryKey: ['admin-questions', examId],
        queryFn: async () => {
            const session = await getSession();
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API}/api/questions/exam/${examId}`,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session?.token ?? ''}`,
                    },
                }
            );
            const payload = await response.json();
            if (!response.ok) throw new Error('Failed to fetch questions');
            return payload.payload.questions as Question[];
        },
    });
}