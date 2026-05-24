'use client'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { X, Save, CloudUpload } from 'lucide-react'
import useDiploma from '../_hooks/use-diploma'
import useUpdateDiploma from './_hooks/use-update-diploma'

export default function EditDiplomaPage() {
    const { id } = useParams<{ id: string }>()
    const router = useRouter()
    const { data: diploma, isLoading } = useDiploma(id)
    const { mutate: update, isPending } = useUpdateDiploma(id)
    const fileRef = useRef<HTMLInputElement>(null)

    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [image, setImage] = useState('')
    const [preview, setPreview] = useState('')

    useEffect(() => {
        if (diploma) {
            setTitle(diploma.title)
            setDescription(diploma.description)
            setImage(diploma.image)
            setPreview(diploma.image)
        }
    }, [diploma])

    const handleFile = (file: File) => {
        const reader = new FileReader()
        reader.onload = (e) => {
            const result = e.target?.result as string
            setImage(result)
            setPreview(result)
        }
        reader.readAsDataURL(file)
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        const file = e.dataTransfer.files[0]
        if (file) handleFile(file)
    }

    const handleSave = () => {
        update({ title, description, image }, {
            onSuccess: () => router.push(`/admin/diplomas/${id}`)
        })
    }

    if (isLoading) return (
        <div className="flex items-center justify-center h-full font-mono text-sm text-blue-600 animate-pulse">
            Loading...
        </div>
    )

    return (
        <div className="flex flex-col gap-6 p-6 bg-white ">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1 font-mono text-sm border-b border-gray-200 pb-4 ">
                <button onClick={() => router.push('/admin/diplomas')} className="text-gray-400 hover:text-gray-600">
                    Diplomas
                </button>
                <span className="text-gray-400">/</span>
                <span className="text-blue-500">Add New Diploma</span>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 border-b border-gray-200 pb-6">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 px-4 py-2 font-mono text-sm border bg-gray-200 border-gray-300 text-gray-600 hover:bg-gray-300 transition-colors"
                >
                    <X className="size-4" />
                    Cancel
                </button>
                <button
                    onClick={handleSave}
                    disabled={isPending}
                    className="flex items-center gap-2 px-4 py-2 font-mono text-sm bg-green-500 text-white hover:bg-green-600 transition-colors disabled:opacity-50"
                >
                    <Save className="size-4" />
                    {isPending ? 'Saving...' : 'Save'}
                </button>
            </div>

            {/* Form */}
            <div className="bg-white border border-gray-200">
                {/* Section header */}
                <div className="px-4 py-3 bg-blue-600">
                    <span className="font-mono text-sm text-white">Diploma Information</span>
                </div>

                <div className="flex flex-col gap-6 p-6">
                    {/* Image upload */}
                    <div className="flex flex-col gap-2">
                        <label className="font-mono text-sm text-gray-700">Image</label>
                        <div
                            onDrop={handleDrop}
                            onDragOver={(e) => e.preventDefault()}
                            onClick={() => fileRef.current?.click()}
                            className="flex items-center gap-4 p-8 border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors"
                        >
                            {preview ? (
                                <Image src={preview} alt="preview" width={48} height={48} className="object-cover shrink-0" />
                            ) : (
                                <div className="flex items-center justify-center w-12 h-12 bg-gray-100 shrink-0">
                                    <CloudUpload className="size-6 text-gray-400" />
                                </div>
                            )}
                            <div className="flex items-center justify-center gap-1 font-mono text-sm text-gray-400 flex-1">
                                <CloudUpload className="size-4" />
                                <span>Drop an image here or </span>
                                <span className="text-blue-500">select from your computer</span>
                            </div>
                        </div>
                        <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]) }}
                        />
                    </div>

                    {/* Title */}
                    <div className="flex flex-col gap-2">
                        <label className="font-mono text-sm text-gray-700">Title</label>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="px-3 py-2 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400"
                        />
                    </div>

                    {/* Description */}
                    <div className="flex flex-col gap-2">
                        <label className="font-mono text-sm text-gray-700">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={5}
                            className="px-3 py-2 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400 resize-none"
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}