'use client'
import { use } from 'react'
import { ChevronLeft, CircleHelp, RotateCcw, FolderOpen } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import useSubmission from './_hooks/use-submission'

export default function ResultPage({ params }: { params: Promise<{ id: string; submissionId: string }> }) {
    const { id, submissionId } = use(params)
    const { data, isLoading } = useSubmission(submissionId)
    const router = useRouter()

    const submission = data?.submission
    const analytics = data?.analytics ?? []

    const correctPct = submission ? (submission.correctAnswers / submission.totalQuestions) * 100 : 0

    const circumference = 2 * Math.PI * 45
    const correctOffset = circumference - (correctPct / 100) * circumference

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="font-mono text-blue-600 animate-pulse">Loading results...</div>
            </div>
        )
    }

    return (
        <div className="flex flex-col min-h-full gap-8 p-10">
            {/* Breadcrumb */}
            <p className="text-sm text-gray-400">
                <Link href="/" className="hover:text-blue-600">Diplomas</Link>
                {' / '}
                <span className="text-blue-600">{submission?.examTitle}</span>
            </p>

            {/* Header */}
            <div className="flex items-center gap-0">
                <button
                    onClick={() => router.back()}
                    className="flex items-center justify-center bg-white border border-blue-600 text-blue-600 h-15 w-12.5 hover:bg-blue-50 transition-colors shrink-0"
                >
                    <ChevronLeft className="size-5" />
                </button>
                <div className="flex items-center flex-1 gap-4 px-6 py-4 bg-blue-600 h-15">
                    <CircleHelp className="text-white size-6 shrink-0" />
                    <h1 className="font-mono text-xl font-bold text-white">
                        {submission?.examTitle} Questions
                    </h1>
                </div>
            </div>

            {/* Progress bar - full */}
            <div className="flex items-center justify-between font-mono text-sm text-gray-500">
                <span>{submission?.examTitle}</span>
                <span>Question <strong className="text-blue-600">{submission?.totalQuestions}</strong> of {submission?.totalQuestions}</span>
            </div>
            <div className="w-full h-2 -mt-6 bg-blue-600 rounded-full" />

            {/* Results heading */}
            <h2 className="font-mono text-xl font-bold text-blue-600">Results:</h2>

            {/* Results content */}
            <div className="flex gap-6">
                {/* Donut chart */}
                <div className="flex flex-col items-center justify-center gap-4 p-6 border border-gray-200 rounded min-w-55 bg-blue-50">
                    <svg width="140" height="140" viewBox="0 0 140 140">
                        <circle cx="70" cy="70" r="45" fill="none" stroke="#ef4444" strokeWidth="20" />
                        <circle
                            cx="70" cy="70" r="45" fill="none"
                            stroke="#22c55e" strokeWidth="20"
                            strokeDasharray={circumference}
                            strokeDashoffset={correctOffset}
                            strokeLinecap="butt"
                            transform="rotate(-90 70 70)"
                        />
                    </svg>
                    <div className="flex flex-col gap-1 font-mono text-sm">
                        <span className="flex items-center gap-2">
                            <span className="bg-green-500 rounded-sm size-3 shrink-0" />
                            Correct: {submission?.correctAnswers}
                        </span>
                        <span className="flex items-center gap-2">
                            <span className="bg-red-500 rounded-sm size-3 shrink-0" />
                            Incorrect: {submission?.wrongAnswers}
                        </span>
                    </div>
                </div>

                {/* Analytics */}
                <div className="flex flex-col flex-1 gap-4 p-4 overflow-y-auto border border-gray-300 border-dashed rounded max-h-105 ">
                    {analytics.map((item) => (
                        <div key={item.questionId} className="flex flex-col gap-2">
                            <h3 className="font-mono text-sm font-bold text-blue-600">
                                {item.questionText}
                            </h3>
                            <label className={`flex items-center gap-3 px-4 py-3 text-sm font-mono border
            ${item.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                                <input type="radio" checked readOnly className="accent-red-500" />
                                {item.selectedAnswer?.text ?? 'No answer'}
                            </label>
                            {!item.isCorrect && (
                                <label className="flex items-center gap-3 px-4 py-3 font-mono text-sm border border-green-200 bg-green-50">
                                    <input type="radio" readOnly className="accent-green-500" />
                                    {item.correctAnswer?.text}
                                </label>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4">
                <button
                    onClick={() => router.push(`/exams/${id}`)}
                    className="flex items-center justify-center flex-1 gap-2 py-4 font-mono text-gray-600 transition-colors bg-gray-200 hover:bg-gray-300"
                >
                    <RotateCcw className="size-4" /> Restart
                </button>
                <Link
                    href="/"
                    className="flex items-center justify-center flex-1 gap-2 py-4 font-mono text-white transition-colors bg-blue-600 hover:bg-blue-700"
                >
                    <FolderOpen className="size-4" /> Explore
                </Link>
            </div>
        </div>
    )
}