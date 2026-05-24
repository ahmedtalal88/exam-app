'use client'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { X, Save, CloudUpload, Trash2, Plus, Ellipsis, Eye, Pencil, ExternalLink } from 'lucide-react'
import useExam from '../_hooks/use-exam'
import useUpdateExam from './_hooks/use-update-exam'
import useQuestions from '../_hooks/use-questions'
import useDiplomas from '@/app/[locale]/admin/diplomas/_hooks/use-diplomas'
import Link from 'next/link'
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export default function EditExamPage() {
    const { id } = useParams<{ id: string }>()
    const router = useRouter()
    const { data: exam, isLoading } = useExam(id)
    const { mutate: update, isPending } = useUpdateExam(id)
    const { data: questions, isLoading: isLoadingQuestions } = useQuestions(id)
    const { data: diplomasData } = useDiplomas(1, 100)
    const fileRef = useRef<HTMLInputElement>(null)

    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [image, setImage] = useState('')
    const [preview, setPreview] = useState('')
    const [duration, setDuration] = useState(20)
    const [diplomaId, setDiplomaId] = useState('')
    const [fileName, setFileName] = useState('')
    const [fileSize, setFileSize] = useState('')

    useEffect(() => {
        if (exam) {
            setTitle(exam.title)
            setDescription(exam.description)
            setImage(exam.image)
            setPreview(exam.image)
            setDuration(exam.duration)
            setDiplomaId(exam.diplomaId)
        }
    }, [exam])

    const handleFile = (file: File) => {
        const reader = new FileReader()
        reader.onload = (e) => {
            const result = e.target?.result as string
            setImage(result)
            setPreview(result)
            setFileName(file.name)
            setFileSize((file.size / (1024 * 1024)).toFixed(2) + ' MB')
        }
        reader.readAsDataURL(file)
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        const file = e.dataTransfer.files[0]
        if (file) handleFile(file)
    }

    const handleSave = () => {
        update({ title, description, image, duration, diplomaId }, {
            onSuccess: () => router.push(`/admin/exams/${id}`)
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
                <button onClick={() => router.push(`/admin/exams/${id}`)} className="text-gray-400 hover:text-gray-600">
                    {exam?.title}
                </button>
                <span className="text-gray-400">/</span>
                <span className="text-blue-500">Edit</span>
            </div>

            {/* Header */}
            <div className="flex items-start justify-between pb-6 border-b border-gray-200">
                <div className="flex flex-col gap-1">
                    <h1 className="font-mono text-lg font-semibold text-gray-800">{exam?.title}</h1>
                    <p className="flex items-center gap-1 font-mono text-sm text-gray-400">
                        Diploma:{' '}
                        <Link href={`/admin/diplomas/${exam?.diplomaId}`} className="flex items-center gap-1 text-blue-500 hover:underline">
                            {exam?.diploma?.title}
                            <ExternalLink className="size-3" />
                        </Link>
                    </p>
                </div>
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

            {/* Exam Information */}
            <div className="bg-white border border-gray-200">
                <div className="px-4 py-3 bg-blue-600">
                    <span className="font-mono text-sm text-white">Exam Information</span>
                </div>

                <div className="grid grid-cols-2 gap-6 p-6">
                    {/* Title */}
                    <div className="flex flex-col gap-2">
                        <label className="font-mono text-sm text-gray-700">Title</label>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="px-3 py-2 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400"
                        />
                    </div>

                    {/* Diploma */}
                    <div className="flex flex-col gap-2">
                        <label className="font-mono text-sm text-gray-700">Diploma</label>
                        <select
                            value={diplomaId}
                            onChange={(e) => setDiplomaId(e.target.value)}
                            className="px-3 py-2 font-mono text-sm bg-white border border-gray-200 outline-none focus:border-blue-400"
                        >
                            {diplomasData?.data.map((d) => (
                                <option key={d.id} value={d.id}>{d.title}</option>
                            ))}
                        </select>
                    </div>

                    {/* Image */}
                    <div className="flex flex-col gap-2">
                        <label className="font-mono text-sm text-gray-700">Image</label>
                        {preview ? (
                            <div className="flex items-center gap-3 p-3 border border-gray-200">
                                <Image src={preview} alt="preview" width={48} height={48} className="object-cover shrink-0" />
                                <span className="flex-1 font-mono text-sm text-gray-600 truncate">{fileName || 'Current image'}</span>
                                {fileSize && <span className="font-mono text-xs text-gray-400">{fileSize}</span>}
                                <button onClick={() => fileRef.current?.click()} className="text-blue-500 hover:text-blue-700">
                                    <CloudUpload className="size-4" />
                                </button>
                                <button onClick={() => { setPreview(''); setImage('') }} className="text-red-400 hover:text-red-600">
                                    <Trash2 className="size-4" />
                                </button>
                            </div>
                        ) : (
                            <div
                                onDrop={handleDrop}
                                onDragOver={(e) => e.preventDefault()}
                                onClick={() => fileRef.current?.click()}
                                className="flex items-center justify-center gap-2 p-6 transition-colors border border-gray-200 cursor-pointer hover:bg-gray-50"
                            >
                                <CloudUpload className="text-gray-400 size-5" />
                                <span className="font-mono text-sm text-gray-400">Drop an image here or </span>
                                <span className="font-mono text-sm text-blue-500">select from your computer</span>
                            </div>
                        )}
                        <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }}
                        />
                    </div>

                    {/* Description */}
                    <div className="flex flex-col gap-2">
                        <label className="font-mono text-sm text-gray-700">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={5}
                            className="px-3 py-2 font-mono text-sm border border-gray-200 outline-none resize-none focus:border-blue-400"
                        />
                    </div>

                    {/* Duration */}
                    <div className="flex flex-col gap-2">
                        <label className="font-mono text-sm text-gray-700">Duration (min)</label>
                        <input
                            type="number"
                            value={duration}
                            onChange={(e) => setDuration(Number(e.target.value))}
                            className="px-3 py-2 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400"
                        />
                    </div>
                </div>
            </div>

            {/* Questions table */}
            <div className="bg-white border border-gray-200">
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

                <div className="grid grid-cols-[1fr_40px] gap-4 px-4 py-3 bg-gray-100 border-b border-gray-200">
                    <span className="font-mono text-sm text-gray-600">Title</span>
                </div>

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