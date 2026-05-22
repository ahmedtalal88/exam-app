'use client'
import { useParams, useRouter } from 'next/navigation'
import { Ban, PenLine, Trash2, ExternalLink } from 'lucide-react'
import useQuestion from './_hooks/use-question'
import Link from 'next/link'

export default function QuestionViewPage() {
    const { id } = useParams<{ id: string }>()
    const router = useRouter()
    const { data: question, isLoading } = useQuestion(id)

    if (isLoading) return (
        <div className="flex items-center justify-center h-full font-mono text-sm text-blue-600 animate-pulse">
            Loading...
        </div>
    )

    if (!question) return (
        <div className="flex items-center justify-center h-full font-mono text-sm text-gray-400">
            Question not found
        </div>
    )

    return (
        <div className="flex flex-col min-h-full gap-6 p-6 bg-gray-100">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1 pb-4 font-mono text-sm border-b border-gray-200">
                <button onClick={() => router.push('/admin/exams')} className="text-gray-400 hover:text-gray-600">
                    Exams
                </button>
                <span className="text-gray-400">/</span>
                <Link href={`/admin/exams/${question.examId}`} className="text-gray-400 hover:text-gray-600 truncate max-w-[200px]">
                    {question.exam.title}
                </Link>
                <span className="text-gray-400">/</span>
                <button onClick={() => router.push(`/admin/exams/${question.examId}`)} className="text-gray-400 hover:text-gray-600">
                    Questions
                </button>
                <span className="text-gray-400">/</span>
                <span className="text-blue-500 truncate max-w-[300px]">{question.text}</span>
            </div>

            {/* Header */}
            <div className="flex items-start justify-between pb-6 border-b border-gray-200">
                <div className="flex flex-col gap-1">
                    <h1 className="font-mono text-lg font-semibold text-gray-800">{question.text}</h1>
                    <p className="flex items-center gap-1 font-mono text-sm text-gray-400">
                        Exam:{' '}
                        <Link href={`/admin/exams/${question.examId}`} className="flex items-center gap-1 text-gray-400 text-blue-500 hover:underline">
                            {question.exam.title}
                            <ExternalLink className="size-3" />
                        </Link>
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 font-mono text-sm text-gray-600 transition-colors bg-gray-200 border border-gray-300 hover:bg-gray-300">
                        <Ban className="size-4" />
                        Immutable
                    </button>
                    <button
                        onClick={() => router.push(`/admin/questions/${id}/edit`)}
                        className="flex items-center gap-2 px-4 py-2 font-mono text-sm text-white transition-colors bg-blue-600 hover:bg-blue-700"
                    >
                        <PenLine className="size-4" />
                        Edit
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 font-mono text-sm text-white transition-colors bg-red-500 hover:bg-red-600">
                        <Trash2 className="size-4" />
                        Delete
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex flex-col gap-4 p-6 bg-white border border-gray-200">
                {/* Headline */}
                <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm text-gray-400">Headline</span>
                    <span className="font-mono text-sm text-gray-800">{question.text}</span>
                </div>

                {/* Exam */}
                <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm text-gray-400">Exam</span>
                    <Link href={`/admin/exams/${question.examId}`} className="flex items-center gap-1 font-mono text-sm text-gray-800 hover:underline">
                        {question.exam.title}
                        <ExternalLink className="text-gray-800 size-3" />
                    </Link>
                </div>

                {/* Answers */}
                <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm text-gray-400">Answers</span>
                    <span className="font-mono text-sm text-gray-800">{question.answers.length}</span>
                </div>
            </div>
        </div>
    )
}