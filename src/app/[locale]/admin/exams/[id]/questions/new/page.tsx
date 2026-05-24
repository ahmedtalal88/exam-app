'use client'
import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'
import { X, Save, Plus, Trash2, Check, LayoutList } from 'lucide-react'
import useBulkAddQuestions from './_hooks/use-bulk-add-questions'
import { toast } from 'sonner'

type AnswerRow = { text: string; isCorrect: boolean }
type QuestionRow = { text: string; answers: AnswerRow[]; newAnswer: string; showInput: boolean }

const emptyQuestion = (): QuestionRow => ({
    text: '',
    answers: [],
    newAnswer: '',
    showInput: false,
})

export default function BulkAddQuestionsPage() {
    const { id: examId } = useParams<{ id: string }>()
    const router = useRouter()

    const [questions, setQuestions] = useState<QuestionRow[]>([emptyQuestion()])
    const [activeTab, setActiveTab] = useState(0)

    const { mutate: bulkAdd, isPending } = useBulkAddQuestions(examId)

    // Question actions
    const addQuestion = () => {
        setQuestions(prev => [...prev, emptyQuestion()])
        setActiveTab(questions.length)
    }

    const removeQuestion = (index: number) => {
        if (questions.length === 1) return
        setQuestions(prev => prev.filter((_, i) => i !== index))
        setActiveTab(Math.max(0, activeTab - 1))
    }

    const updateQuestion = (index: number, field: keyof QuestionRow, value: string | boolean | AnswerRow[]) => {
        setQuestions(prev => prev.map((q, i) => i === index ? { ...q, [field]: value } : q))
    }

    // Answer actions
    const addAnswer = (qIndex: number) => {
        const q = questions[qIndex]
        if (!q.newAnswer.trim()) return
        const newAnswers = [...q.answers, { text: q.newAnswer.trim(), isCorrect: false }]
        setQuestions(prev => prev.map((q, i) => i === qIndex
            ? { ...q, answers: newAnswers, newAnswer: '', showInput: false }
            : q
        ))
    }

    const markCorrect = (qIndex: number, aIndex: number) => {
        const newAnswers = questions[qIndex].answers.map((a, i) => ({ ...a, isCorrect: i === aIndex }))
        updateQuestion(qIndex, 'answers', newAnswers)
    }

    const deleteAnswer = (qIndex: number, aIndex: number) => {
        const newAnswers = questions[qIndex].answers.filter((_, i) => i !== aIndex)
        updateQuestion(qIndex, 'answers', newAnswers)
    }

    const handleSave = () => {
        for (let i = 0; i < questions.length; i++) {
            const q = questions[i]
            if (!q.text.trim()) { toast.error(`Q${i + 1}: Question text is required`); return }
            if (q.answers.length < 2) { toast.error(`Q${i + 1}: At least 2 answers required`); return }
            if (q.answers.filter(a => a.isCorrect).length !== 1) {
                toast.error(`Q${i + 1}: Exactly one correct answer required`)
                return
            }
        }

        bulkAdd(
            questions.map(q => ({ text: q.text, answers: q.answers })),
            { onSuccess: () => router.push(`/admin/exams/${examId}`) }
        )
    }

    const activeQ = questions[activeTab]

    return (
        <div className="flex flex-col min-h-full gap-6 p-6 bg-gray-100">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1 pb-4 font-mono text-sm border-b border-gray-200">
                <button onClick={() => router.push('/admin/exams')} className="text-gray-400 hover:text-gray-600">
                    Exams
                </button>
                <span className="text-gray-400">/</span>
                <button onClick={() => router.push(`/admin/exams/${examId}`)} className="text-gray-400 hover:text-gray-600">
                    Exam
                </button>
                <span className="text-gray-400">/</span>
                <span className="text-blue-500">Create New Question</span>
            </div>

            {/* Header Actions */}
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

            {/* Questions */}
            <div className="bg-white border border-gray-200">
                <div className="px-4 py-3 bg-blue-600">
                    <span className="font-mono text-sm text-white">Questions</span>
                </div>

                {/* Tabs */}
                <div className="flex items-center overflow-x-auto border-b border-gray-200">
                    {questions.map((_, index) => (
                        <div key={index} className="relative flex items-center shrink-0">
                            <button
                                onClick={() => setActiveTab(index)}
                                className={`px-4 py-2.5 font-mono text-sm transition-colors whitespace-nowrap
                                    ${activeTab === index
                                        ? 'text-blue-600 border-b-2 border-blue-600'
                                        : 'text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                Q{index + 1}
                            </button>
                            {questions.length > 1 && (
                                <button
                                    onClick={() => removeQuestion(index)}
                                    className="absolute flex items-center justify-center w-4 h-4 text-red-400 -top-1 -right-1 hover:text-red-600"
                                >
                                    <X className="size-3" />
                                </button>
                            )}
                        </div>
                    ))}
                    <button
                        onClick={addQuestion}
                        className="px-3 py-2.5 text-gray-400 hover:text-blue-600 transition-colors shrink-0"
                    >
                        <Plus className="size-4" />
                    </button>
                </div>

                {/* Active Question */}
                <div className="flex flex-col gap-4 p-6">
                    {/* Headline */}
                    <div className="flex flex-col gap-2">
                        <label className="font-mono text-sm text-gray-700">Question Headline</label>
                        <textarea
                            value={activeQ.text}
                            onChange={(e) => updateQuestion(activeTab, 'text', e.target.value)}
                            rows={3}
                            placeholder="Enter question text..."
                            className="px-3 py-2 font-mono text-sm border border-gray-200 outline-none resize-none focus:border-blue-400"
                        />
                    </div>

                    {/* Answers */}
                    <div className="border border-gray-200">
                        {/* Answers Header */}
                        <div className="flex items-center justify-between px-4 py-3 bg-gray-100 border-b border-gray-200">
                            <span className="font-mono text-sm text-gray-600">Body</span>
                            <button
                                onClick={() => updateQuestion(activeTab, 'showInput', true)}
                                className="flex items-center gap-1 px-3 py-1.5 font-mono text-sm text-white transition-colors bg-emerald-500 hover:bg-emerald-600"
                            >
                                <Plus className="size-4" />
                                Add Answer
                            </button>
                        </div>

                        {/* Answer rows */}
                        {activeQ.answers.map((answer, aIndex) => (
                            <div key={aIndex} className="grid grid-cols-[40px_1fr_140px] gap-4 px-4 py-3 items-center border-t border-gray-100">
                                <button
                                    onClick={() => deleteAnswer(activeTab, aIndex)}
                                    className="flex items-center justify-center w-8 h-8 text-red-400 transition-colors hover:bg-red-50"
                                >
                                    <Trash2 className="size-4" />
                                </button>
                                <span className="font-mono text-sm text-gray-800">{answer.text}</span>
                                <button
                                    onClick={() => markCorrect(activeTab, aIndex)}
                                    className={`flex items-center justify-end gap-1 font-mono text-sm transition-colors
                                        ${answer.isCorrect ? 'text-green-500' : 'text-gray-400 hover:text-green-500'}`}
                                >
                                    <Check className="size-4" />
                                    {answer.isCorrect ? 'Correct Answer' : 'Mark Correct'}
                                </button>
                            </div>
                        ))}

                        {/* New answer input */}
                        {activeQ.showInput && (
                            <div className="grid grid-cols-[40px_1fr_100px] gap-4 px-4 py-3 items-center border-t border-blue-200 bg-blue-50">
                                <button
                                    onClick={() => {
                                        updateQuestion(activeTab, 'showInput', false)
                                        updateQuestion(activeTab, 'newAnswer', '')
                                    }}
                                    className="flex items-center justify-center w-8 h-8 text-red-400 hover:bg-red-50"
                                >
                                    <X className="size-4" />
                                </button>
                                <input
                                    value={activeQ.newAnswer}
                                    onChange={(e) => updateQuestion(activeTab, 'newAnswer', e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && addAnswer(activeTab)}
                                    placeholder="Enter answer body"
                                    className="px-3 py-2 font-mono text-sm bg-white border border-blue-300 outline-none focus:border-blue-500"
                                    autoFocus
                                />
                                <button
                                    onClick={() => addAnswer(activeTab)}
                                    className="flex items-center justify-center gap-1 px-3 py-2 font-mono text-sm text-white bg-emerald-500 hover:bg-emerald-600"
                                >
                                    <Plus className="size-4" />
                                    Add
                                </button>
                            </div>
                        )}

                        {activeQ.answers.length === 0 && !activeQ.showInput && (
                            <div className="flex items-center justify-center py-8 font-mono text-sm text-gray-400">
                                No answers yet - click &quot;Add Answer&quot; to start
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}