'use client'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { Ban, PenLine, Trash2, Plus, ArrowUpDown, Ellipsis, Eye, Pencil, ExternalLink, ArrowDownWideNarrow } from 'lucide-react'
import useExam from './_hooks/use-exam'
import useQuestions from './_hooks/use-questions'
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Link from 'next/link'

export default function ExamViewPage() {
    const { id } = useParams<{ id: string }>()
    const router = useRouter()
    const { data: exam, isLoading } = useExam(id)
    const { data: questions, isLoading: isLoadingQuestions } = useQuestions(id)

    if (isLoading) return (
        <div className="flex items-center justify-center h-full font-mono text-sm text-blue-600 animate-pulse">
            Loading...
        </div>
    )

    if (!exam) return (
        <div className="flex items-center justify-center h-full font-mono text-sm text-gray-400">
            Exam not found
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
                <span className="text-blue-500">{exam.title}</span>
            </div>

            {/* Header */}
            <div className="flex items-start justify-between pb-6 border-b border-gray-200">
                <div className="flex flex-col gap-1">
                    <h1 className="font-mono text-lg font-semibold text-gray-800">{exam.title}</h1>
                    <p className="flex items-center gap-1 font-mono text-sm text-gray-400">
                        Diploma:{' '}
                        <Link href={`/admin/diplomas/${exam?.diplomaId}`} className="flex items-center gap-1 text-gray-400 text-blue-500 hover:underline">
                            {exam?.diploma?.title}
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
                        onClick={() => router.push(`/admin/exams/${id}/edit`)}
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
                {/* Image */}
                <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm text-gray-400">Image</span>
                    {exam.image && (
                        <Image src={exam.image} alt={exam.title} width={240} height={180} className="object-cover" />
                    )}
                </div>

                {/* Title */}
                <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm text-gray-400">Title</span>
                    <span className="font-mono text-sm text-gray-800">{exam.title}</span>
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm text-gray-400">Description</span>
                    <p className="font-mono text-sm leading-relaxed text-gray-800">{exam.description}</p>
                </div>

                {/* Diploma */}
                <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm text-gray-400">Diploma</span>
                    <p className="flex items-center gap-1 font-mono text-sm text-gray-400">
                        Diploma:{' '}
                        <Link href={`/admin/diplomas/${exam?.diplomaId}`} className="flex items-center gap-1 text-gray-800 text-blue-500 hover:underline">
                            {exam?.diploma?.title}
                            <ExternalLink className="size-3" />
                        </Link>
                    </p>
                </div>

                {/* Duration */}
                <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm text-gray-400">Duration</span>
                    <span className="font-mono text-sm text-gray-800">{exam.duration} Minutes</span>
                </div>

                {/* No. of Questions */}
                <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm text-gray-400">No. of Questions</span>
                    <span className="font-mono text-sm text-gray-800">{exam.questionsCount}</span>
                </div>
            </div>

            {/* Questions table */}
            <div className="bg-white border border-gray-200">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 bg-blue-600">
                    <span className="font-mono text-sm text-white">Exam Questions</span>
                    <button
                        onClick={() => router.push(`/admin/exams/${id}/questions/new`)}
                        className="flex items-center gap-1 font-mono text-sm text-white hover:opacity-80"
                    >
                        <Plus className="size-4" />
                        Add Questions
                    </button>
                </div>

                {/* Table header */}
                <div className="grid grid-cols-[1fr_40px] gap-4 px-4 py-3 bg-gray-100 border-b border-gray-200">
                    <span className="font-mono text-sm text-gray-600">Title</span>
                    <div className="flex items-center justify-end gap-1">
                        <span className="font-mono text-sm text-gray-600">Sort </span>
                    </div>
                </div>

                {/* Rows */}
                {isLoadingQuestions ? (
                    <div className="flex items-center justify-center py-10 font-mono text-sm text-blue-600 animate-pulse">
                        Loading questions...
                    </div>
                ) : !questions?.length ? (
                    <div className="flex items-center justify-center py-10 font-mono text-sm text-gray-400">
                        No questions found
                    </div>
                ) : (
                    questions.map((question) => (
                        <div key={question.id} className="grid grid-cols-[1fr_40px] gap-4 px-4 py-3 items-center border-t border-gray-100 hover:bg-gray-50 transition-colors">
                            <span className="font-mono text-sm text-gray-800">{question.text}</span>
                            <DropdownMenu>
                                <DropdownMenuTrigger className="flex items-center justify-center w-8 h-8 transition-colors bg-gray-200 hover:bg-gray-300">
                                    <Ellipsis className="text-gray-500 size-4" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem
                                        onClick={() => router.push(`/admin/questions/${question.id}`)}
                                        className="flex items-center gap-2 font-mono text-sm cursor-pointer"
                                    >
                                        <Eye className="size-4 text-emerald-400" />
                                        View
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => router.push(`/admin/questions/${question.id}/edit`)}
                                        className="flex items-center gap-2 font-mono text-sm cursor-pointer"
                                    >
                                        <Pencil className="text-blue-400 size-4" />
                                        Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className="flex items-center gap-2 font-mono text-sm cursor-pointer">
                                        <Trash2 className="text-red-400 size-4" />
                                        Delete
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}