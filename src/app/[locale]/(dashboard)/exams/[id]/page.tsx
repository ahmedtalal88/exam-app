'use client'
import { use, useState, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, CircleHelp } from 'lucide-react'
import Link from 'next/link'
import useQuestions from './_hooks/use-questions'
import { useRouter } from 'next/navigation'
import { getSession } from 'next-auth/react'

export default function ExamQuestionsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params)
    const { data: questions, isLoading } = useQuestions(id)
    const router = useRouter()

    const [currentIndex, setCurrentIndex] = useState(0)
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({})
    const [timeLeft, setTimeLeft] = useState(20 * 60) // 20 minutes default

    const currentQuestion = questions?.[currentIndex]
    const totalQuestions = questions?.length ?? 0
    const examTitle = currentQuestion?.exam?.title ?? 'Exam'
    const diplomaTitle = 'Frontend Development' // can be passed via state if needed



    const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0')
    const seconds = String(timeLeft % 60).padStart(2, '0')
    const progress = totalQuestions > 0 ? ((currentIndex + 1) / totalQuestions) * 100 : 0
    const timerProgress = (timeLeft / (20 * 60)) * 100

    const handleSelect = (answerId: string) => {
        setSelectedAnswers((prev) => ({
            ...prev,
            [currentQuestion!.id]: answerId,
        }))
    }

    const [startedAt] = useState(new Date().toISOString())

    const handleSubmit = async () => {
        const session = await getSession()
        const answers = Object.entries(selectedAnswersRef.current).map(([questionId, answerId]) => ({
            questionId,
            answerId,
        }))

        const response = await fetch(`${process.env.NEXT_PUBLIC_API}/api/submissions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session?.token ?? ''}`,
            },
            body: JSON.stringify({ examId: id, answers, startedAt }),
        })

        const payload = await response.json()
        if (response.ok) {
            router.push(`/exams/${id}/result/${payload.payload.submission.id}`)
        }
    }

    // Timer
    const selectedAnswersRef = useRef(selectedAnswers)
    useEffect(() => {
        selectedAnswersRef.current = selectedAnswers
    }, [selectedAnswers])

    useEffect(() => {
        if (!questions) return
        const interval = setInterval(() => {
            setTimeLeft((t) => {
                if (t <= 1) {
                    clearInterval(interval)
                    router.push(`/exams/${id}/result?answers=${encodeURIComponent(JSON.stringify(selectedAnswersRef.current))}`)
                    return 0
                }
                return t - 1
            })
        }, 1000)
        return () => clearInterval(interval)
    }, [questions, id, router])

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="font-mono text-blue-600 animate-pulse">Loading questions...</div>
            </div>
        )
    }

    return (
        <div className="flex flex-col min-h-full gap-8 p-10">
            {/* Breadcrumb */}
            <p className="text-sm text-gray-400">
                <Link href="/" className="hover:text-blue-600">Diplomas</Link>
                {' / '}
                <span className="cursor-pointer hover:text-blue-600">{diplomaTitle}</span>
                {' / '}
                <span className="text-blue-600">{examTitle}</span>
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
                        {examTitle} Questions
                    </h1>
                </div>
            </div>

            {/* Progress bar + Timer */}
            <div className="flex items-center gap-6">
                <div className="flex flex-col flex-1 gap-1">
                    <div className="flex items-center justify-between font-mono text-sm text-gray-500">
                        <span>{diplomaTitle} - {examTitle}</span>
                        <span>
                            Question <strong className="text-blue-600">{currentIndex + 1}</strong> of {totalQuestions}
                        </span>
                    </div>
                    {/* Progress bar */}
                    <div className="h-2 overflow-hidden bg-gray-200 rounded-full">
                        <div
                            className="h-full transition-all duration-300 bg-blue-600"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Circular timer */}
                <div className="relative size-16 shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="2.5" />
                        <circle
                            cx="18" cy="18" r="15.9" fill="none"
                            stroke="#2563eb" strokeWidth="2.5"
                            strokeDasharray="100"
                            strokeDashoffset={100 - timerProgress}
                            strokeLinecap="round"
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="font-mono text-xs font-bold text-blue-600">{minutes}:{seconds}</span>
                    </div>
                </div>
            </div>

            {/* Question */}
            {currentQuestion && (
                <div className="flex flex-col gap-4">
                    <h2 className="font-mono text-xl font-bold text-blue-600">
                        {currentQuestion.text}
                    </h2>

                    {/* Answers */}
                    <div className="flex flex-col gap-2">
                        {currentQuestion.answers.map((answer) => {
                            const isSelected = selectedAnswers[currentQuestion.id] === answer.id
                            return (
                                <label
                                    key={answer.id}
                                    className={`flex items-center gap-3 px-4 py-4 cursor-pointer border transition-colors font-mono text-sm
                                        ${isSelected
                                            ? 'border-blue-600 bg-blue-50'
                                            : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name={`question-${currentQuestion.id}`}
                                        value={answer.id}
                                        checked={isSelected}
                                        onChange={() => handleSelect(answer.id)}
                                        className="accent-blue-600"
                                    />
                                    {answer.text}
                                </label>
                            )
                        })}
                    </div>
                </div>
            )}

            {/* Navigation */}
            <div className="flex gap-4 mt-auto">
                <button
                    onClick={() => setCurrentIndex((i) => Math.max(i - 1, 0))}
                    disabled={currentIndex === 0}
                    className="flex items-center justify-center flex-1 gap-2 py-4 font-mono text-gray-500 transition-colors bg-gray-200 disabled:opacity-40 hover:bg-gray-300"
                >
                    <ChevronLeft className="size-4" /> Previous
                </button>

                {currentIndex < totalQuestions - 1 ? (
                    <button
                        onClick={() => setCurrentIndex((i) => i + 1)}
                        className="flex items-center justify-center flex-1 gap-2 py-4 font-mono text-white transition-colors bg-blue-600 hover:bg-blue-700"
                    >
                        Next <ChevronRight className="size-4" />
                    </button>
                ) : (
                    <button
                        onClick={handleSubmit}
                        className="flex items-center justify-center flex-1 gap-2 py-4 font-mono text-white transition-colors bg-blue-600 hover:bg-blue-700"
                    >
                        Submit
                    </button>
                )}
            </div>
        </div>
    )
}