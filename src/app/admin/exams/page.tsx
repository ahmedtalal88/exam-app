'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import {
    Search, SlidersHorizontal, X, Plus, Ellipsis,
    Eye, Pencil, Trash2, ArrowDownWideNarrow,
    ArrowDownAZ, ArrowUpAZ, CalendarArrowDown, CalendarArrowUp,
    ArrowDown01, ArrowUp01, ChevronLeft, ChevronRight, ChevronsUpDown,
    ChevronsDownUp
} from 'lucide-react'
import useExams from './_hooks/use-exams'
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const LIMIT = 20

const SORT_OPTIONS = [
    { value: 'title_desc', label: 'Title', sub: 'descending', icon: <ArrowDownAZ className="size-4" /> },
    { value: 'title_asc', label: 'Title', sub: 'ascending', icon: <ArrowUpAZ className="size-4" /> },
    { value: 'questions_desc', label: 'Questions No.', sub: 'descending', icon: <ArrowDown01 className="size-4" /> },
    { value: 'questions_asc', label: 'Questions No.', sub: 'ascending', icon: <ArrowUp01 className="size-4" /> },
    { value: 'newest_desc', label: 'Newest', sub: 'descending', icon: <CalendarArrowDown className="size-4" /> },
    { value: 'newest_asc', label: 'Newest', sub: 'ascending', icon: <CalendarArrowUp className="size-4" /> },
]

export default function AdminExamsPage() {
    const router = useRouter()
    const [page, setPage] = useState(1)
    const [search, setSearch] = useState('')
    const [searchInput, setSearchInput] = useState('')
    const [immutable, setImmutable] = useState('')
    const [appliedImmutable, setAppliedImmutable] = useState('')
    const [showFilters, setShowFilters] = useState(true)
    const [sortOpen, setSortOpen] = useState(false)
    const [sort, setSort] = useState('')

    const { data, isLoading } = useExams(page, LIMIT, search || undefined, undefined, appliedImmutable || undefined)

    const totalPages = data?.metadata.totalPages ?? 1
    const total = data?.metadata.total ?? 0
    const from = (page - 1) * LIMIT + 1
    const to = Math.min(page * LIMIT, total)

    const handleApply = () => {
        setSearch(searchInput)
        setAppliedImmutable(immutable)
        setPage(1)
    }

    const handleClear = () => {
        setSearchInput('')
        setSearch('')
        setImmutable('')
        setAppliedImmutable('')
        setPage(1)
    }

    return (
        <div className="flex flex-col gap-6 p-6">
            {/* Breadcrumb */}
            <p className="pb-4 font-mono text-sm text-gray-400 border-b border-gray-200">Exams</p>

            {/* Top bar */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-sm text-gray-600">
                    <span>{from} - {to} of {total}</span>
                    <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                        className="p-1 bg-gray-200 border border-gray-200 hover:bg-gray-300 disabled:opacity-40"
                    >
                        <ChevronLeft className="size-4" />
                    </button>
                    <span>Page {page} of {totalPages}</span>
                    <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                        className="p-1 bg-gray-200 border border-gray-200 hover:bg-gray-300 disabled:opacity-40"
                    >
                        <ChevronRight className="size-4" />
                    </button>
                </div>
                <button
                    onClick={() => router.push('/admin/exams/new')}
                    className="flex items-center gap-2 px-4 py-2 font-mono text-sm text-white transition-colors bg-green-500 hover:bg-green-600"
                >
                    <Plus className="size-4" />
                    Create New Exam
                </button>
            </div>

            {/* Search & Filters */}
            <div className="bg-white border border-gray-200">
                <div className="flex items-center justify-between px-4 py-3 bg-blue-600">
                    <div className="flex items-center gap-2 font-mono text-sm text-white">
                        <SlidersHorizontal className="size-4" />
                        Search & Filters
                    </div>
                    <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-1 font-mono text-sm text-white hover:opacity-80">
                        <ChevronsDownUp className="size-4" />
                        {showFilters ? 'Hide' : 'Show'}
                    </button>
                </div>

                {showFilters && (
                    <div className="flex flex-col gap-4 p-4">
                        <div className="relative">
                            <input
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleApply()}
                                placeholder="Search by title"
                                className="w-full px-4 py-2 pr-10 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400"
                            />
                            <Search className="absolute text-gray-400 -translate-y-1/2 right-3 top-1/2 size-4" />
                        </div>

                        <div className="flex gap-4">
                            {/* Diploma filter */}
                            <div className="relative w-fit">
                                <select className="w-[326px] py-2 pl-4 pr-10 font-mono text-sm text-gray-400 bg-white border border-gray-200 outline-none appearance-none cursor-pointer focus:border-blue-400">
                                    <option value="">Diploma</option>
                                </select>
                                <ChevronsUpDown className="absolute text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2 size-4" />
                            </div>

                            {/* Immutability filter */}
                            <div className="relative w-fit">
                                <select
                                    value={immutable}
                                    onChange={(e) => setImmutable(e.target.value)}
                                    className="w-[326px] py-2 pl-4 pr-10 font-mono text-sm text-gray-400 bg-white border border-gray-200 outline-none appearance-none cursor-pointer focus:border-blue-400"
                                >
                                    <option value="">Immutability</option>
                                    <option value="true">Immutable</option>
                                    <option value="false">Mutable</option>
                                </select>
                                <ChevronsUpDown className="absolute text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2 size-4" />
                            </div>
                        </div>

                        <div className="flex justify-end gap-2">
                            <button
                                onClick={handleClear}
                                className="px-4 py-2 font-mono text-sm text-gray-600 transition-colors hover:bg-gray-100"
                            >
                                Clear
                            </button>
                            <button
                                onClick={handleApply}
                                className="px-4 py-2 font-mono text-sm text-black transition-colors bg-gray-200 hover:bg-gray-300"
                            >
                                Apply
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Table */}
            <div className="bg-white border border-gray-200">
                <div className="grid grid-cols-[80px_1fr_200px_150px_80px] gap-4 px-4 py-3 bg-blue-600 font-mono text-sm text-white">
                    <span>Image</span>
                    <span>Title</span>
                    <span>Diploma</span>
                    <span>No. of Questions</span>
                    <div className="relative flex items-center justify-end gap-1">
                        <button onClick={() => setSortOpen(!sortOpen)} className="flex items-center gap-1 hover:opacity-80">
                            <span>Sort</span>
                            <ArrowDownWideNarrow className="size-4" />
                        </button>
                        {sortOpen && (
                            <div className="absolute right-0 z-10 text-gray-900 bg-white border border-gray-200 shadow-md top-8 w-68">
                                {SORT_OPTIONS.map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => { setSort(option.value); setSortOpen(false) }}
                                        className={`flex items-center gap-3 w-full px-4 py-3 font-mono text-sm text-left hover:bg-blue-50 transition-colors
                        ${sort === option.value ? 'bg-blue-50' : ''}`}
                                    >
                                        {option.icon}
                                        <span>
                                            <span className="font-inter">{option.label}</span>
                                            <span className="text-gray-500"> ({option.sub})</span>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20 font-mono text-sm text-blue-600 animate-pulse">Loading...</div>
                ) : data?.data.length === 0 ? (
                    <div className="flex items-center justify-center py-20 font-mono text-sm text-gray-400">No exams found</div>
                ) : (
                    data?.data.map((exam) => (
                        <div key={exam.id} className="grid grid-cols-[80px_1fr_200px_150px_80px] gap-4 px-4 py-3 items-center border-t border-gray-100 hover:bg-gray-50 transition-colors">
                            {exam.image ? (
                                <Image src={exam.image} alt={exam.title} width={64} height={48} className="object-cover" />
                            ) : (
                                <div className="w-16 h-12 bg-gray-100" />
                            )}
                            <span className="font-mono text-sm text-gray-800 truncate" title={exam.title}>{exam.title}</span>
                            <span className="font-mono text-sm text-gray-500 truncate" title={exam.diploma?.title}>{exam.diploma?.title}</span>
                            <span className="font-mono text-sm text-gray-500">{exam.questionsCount}</span>
                            <DropdownMenu>
                                <DropdownMenuTrigger className="flex items-center justify-center w-8 h-8 transition-colors bg-gray-200 hover:bg-gray-300">
                                    <Ellipsis className="text-gray-500 size-4" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="border-gray-700 bg-gray-50 ">
                                    <DropdownMenuItem onClick={() => router.push(`/admin/exams/${exam.id}`)}
                                        className="flex items-center gap-2 font-mono text-sm cursor-pointer hover:bg-gray-800"
                                    >
                                        <Eye className="size-4 text-emerald-400" />
                                        View
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => router.push(`/admin/exams/${exam.id}/edit`)}
                                        className="flex items-center gap-2 font-mono text-sm cursor-pointer hover:bg-gray-800"
                                    >
                                        <Pencil className="text-blue-400 size-4" />
                                        Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className="flex items-center gap-2 font-mono text-sm cursor-pointer hover:bg-gray-800"
                                    >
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