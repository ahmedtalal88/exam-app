'use client'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { X, Save, Trash2, Plus, Check, LayoutList, ChevronDown } from 'lucide-react'
import useQuestion from '../_hooks/use-question'
import useUpdateQuestion from './_hooks/use-update-question'

type AnswerRow = { id?: string; text: string; isCorrect: boolean }

export default function EditQuestionPage() {
    const { id } = useParams<{ id: string }>()
    const router = useRouter()
    const { data: question, isLoading } = useQuestion(id)
    const { mutate: update, isPending } = useUpdateQuestion(id)

    const [text, setText] = useState('')
    const [answers, setAnswers] = useState<AnswerRow[]>([])
    const [newAnswer, setNewAnswer] = useState('')
    const [showInput, setShowInput] = useState(false)

    useEffect(() => {
        if (question) {
            setText(question.text)
            setAnswers(question.answers.map(a => ({ id: a.id, text: a.text, isCorrect: a.isCorrect })))
        }
    }, [question?.id])

    const handleMarkCorrect = (index: number) => {
        setAnswers(prev => prev.map((a, i) => ({ ...a, isCorrect: i === index })))
    }

    const handleDeleteAnswer = (index: number) => {
        setAnswers(prev => prev.filter((_, i) => i !== index))
    }

    const handleAddAnswer = () => {
        if (!newAnswer.trim()) return
        setAnswers(prev => [...prev, { text: newAnswer.trim(), isCorrect: false }])
        setNewAnswer('')
        setShowInput(false)
    }

    const handleSave = () => {
        const correctCount = answers.filter(a => a.isCorrect).length
        if (correctCount !== 1) {
            return
        }
        update({ text, answers: answers.map(a => ({ text: a.text, isCorrect: a.isCorrect })) }, {
            onSuccess: () => router.push(`/admin/questions/${id}`)
        })
    }

    if (isLoading) return (
        <div className="flex items-center justify-center h-full font-mono text-sm text-blue-600 animate-pulse">
            Loading...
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
                <span className="text-blue-500">Create New Question</span>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pb-6 border-b border-gray-200">
                <button className="flex items-center gap-2 px-4 py-2 font-mono text-sm text-gray-800 transition-colors bg-gray-200 border border-gray-300 hover:bg-gray-300">
                    <LayoutList className="size-4" />
                    Bulk Add Mode
                </button>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 px-4 py-2 font-mono text-sm text-gray-600 transition-colors bg-gray-200 border border-gray-300 hover:bg-gray-300"
                    >
                        <X className="size-4" />
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isPending}
                        className="flex items-center gap-2 px-4 py-2 font-mono text-sm text-white transition-colors bg-green-500 hover:bg-green-600 disabled:opacity-50"
                    >
                        <Save className="size-4" />
                        {isPending ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>

            {/* Question Information */}
            <div className="bg-white border border-gray-200">
                <div className="px-4 py-3 bg-blue-600">
                    <span className="font-mono text-sm text-white">Question Information</span>
                </div>
                <div className="flex flex-col gap-4 p-6">
                    {/* Exam - readonly */}
                    <div className="flex flex-col gap-2">
                        <label className="font-mono text-sm text-gray-800">Exam</label>
                        <div className="flex items-center justify-between px-3 py-2 font-mono text-sm text-gray-400 border border-gray-200 bg-gray-50">
                            <span>{question?.exam.title ?? 'Select exam'}</span>
                            <ChevronDown className="text-gray-400 size-4" />
                        </div>
                    </div>

                    {/* Question Headline */}
                    <div className="flex flex-col gap-2">
                        <label className="font-mono text-sm text-gray-700">Question Headline</label>
                        <input
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            className="px-3 py-2 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400"
                        />
                    </div>
                </div>
            </div>

            {/* Question Answers */}
            <div className="bg-white border border-gray-200">
                <div className="flex items-center justify-between px-4 py-3 bg-blue-600">
                    <span className="font-mono text-sm text-white">Question Answers</span>
                    <button
                        onClick={() => setShowInput(true)}
                        className="flex items-center gap-1 font-mono text-sm text-white hover:opacity-80"
                    >
                        <Plus className="size-4" />
                        Add Answer
                    </button>
                </div>

                {/* Table header */}
                <div className="grid grid-cols-[40px_1fr_120px] gap-4 px-4 py-3 bg-gray-100 border-b border-gray-200">
                    <span />
                    <span className="font-mono text-sm text-gray-600">Body</span>
                </div>

                {/* Answer rows */}
                {answers.map((answer, index) => (
                    <div key={index} className="grid grid-cols-[40px_1fr_120px] gap-4 px-4 py-3 items-center border-t border-gray-100">
                        <button
                            onClick={() => handleDeleteAnswer(index)}
                            className="flex items-center justify-center w-8 h-8 text-red-400 transition-colors hover:bg-red-50"
                        >
                            <Trash2 className="size-4" />
                        </button>
                        <span className="font-mono text-sm text-gray-800">{answer.text}</span>
                        <button
                            onClick={() => handleMarkCorrect(index)}
                            className={`flex items-center justify-end gap-1 font-mono text-sm transition-colors ${answer.isCorrect ? 'text-green-500' : 'text-gray-500 hover:text-green-500'
                                }`}
                        >
                            <Check className="size-4" />
                            {answer.isCorrect ? 'Correct Answer' : 'Mark Correct'}
                        </button>
                    </div>
                ))}

                {/* New answer input */}
                {showInput && (
                    <div className="grid grid-cols-[40px_1fr_120px] gap-4 px-4 py-3 items-center border-t border-blue-200 bg-blue-50">
                        <button
                            onClick={() => { setShowInput(false); setNewAnswer('') }}
                            className="flex items-center justify-center w-8 h-8 text-red-400 transition-colors hover:bg-red-50"
                        >
                            <X className="size-4" />
                        </button>
                        <input
                            value={newAnswer}
                            onChange={(e) => setNewAnswer(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddAnswer()}
                            placeholder="Enter answer body"
                            className="px-3 py-2 font-mono text-sm bg-white border border-blue-300 outline-none focus:border-blue-500"
                            autoFocus
                        />
                        <button
                            onClick={handleAddAnswer}
                            className="flex items-center justify-center gap-1 px-3 py-2 font-mono text-sm text-white transition-colors bg-emerald-500 hover:bg-emerald-600"
                        >
                            <Plus className="size-4" />
                            Add
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}