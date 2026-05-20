'use client'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { Pencil, Trash2, Lock, Ban, PenLine } from 'lucide-react'
import useDiploma from './_hooks/use-diploma'

export default function DiplomaViewPage() {
    const { id } = useParams<{ id: string }>()
    const router = useRouter()
    const { data: diploma, isLoading } = useDiploma(id)

    if (isLoading) return (
        <div className="flex items-center justify-center h-full font-mono text-sm text-blue-600 animate-pulse">
            Loading...
        </div>
    )

    if (!diploma) return (
        <div className="flex items-center justify-center h-full font-mono text-sm text-gray-400">
            Diploma not found
        </div>
    )

    return (
        <div className="flex flex-col gap-6 p-6 bg-gray-100">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1 font-mono text-sm border-b border-gray-200 pb-4">
                <button onClick={() => router.push('/admin/diplomas')} className="text-gray-400 hover:text-gray-600">
                    Diplomas
                </button>
                <span className="text-gray-400">/</span>
                <span className="text-blue-500">{diploma.title}</span>
            </div>

            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-200 pb-6">
                <h1 className="font-mono text-lg font-semibold text-gray-800">{diploma.title}</h1>
                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 font-mono text-sm border bg-gray-200 border-gray-300 text-gray-600 hover:bg-gray-300 transition-colors">
                        <Ban className="size-4" />
                        Immutable
                    </button>
                    <button
                        onClick={() => router.push(`/admin/diplomas/${id}/edit`)}
                        className="flex items-center gap-2 px-4 py-2 font-mono text-sm border bg-blue-600 text-white border-blue-500  hover:bg-blue-700 transition-colors"
                    >
                        <PenLine className="size-4" />
                        Edit
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 font-mono text-sm bg-red-500 text-white hover:bg-red-600 transition-colors">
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
                    {diploma.image && (
                        <Image
                            src={diploma.image}
                            alt={diploma.title}
                            width={240}
                            height={220}
                            className="object-cover"
                        />
                    )}
                </div>

                {/* Title */}
                <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm text-gray-400">Title</span>
                    <span className="font-mono text-sm text-gray-800">{diploma.title}</span>
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1">
                    <span className="font-mono text-sm text-gray-400">Description</span>
                    <p className="font-mono text-sm text-gray-800 leading-relaxed">{diploma.description}</p>
                </div>
            </div>
        </div>
    )
}
