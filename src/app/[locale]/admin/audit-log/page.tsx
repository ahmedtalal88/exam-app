'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    ArrowDownAZ,
    ArrowDownWideNarrow,
    ArrowUpAZ,
    CalendarArrowDown,
    CalendarArrowUp,
    ChevronLeft,
    ChevronRight,
    ChevronsDownUp,
    ChevronsUpDown,
    Ellipsis,
    ExternalLink,
    Eye,
    AlertTriangle,
    ServerCrash,
    SlidersHorizontal,
    Trash2,
    X,
} from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import useAuditLogs, { AuditLog, useClearAuditLogs, useDeleteAuditLog } from './_hooks/use-audit-logs'

const LIMIT = 20

const SORT_OPTIONS = [
    { value: 'action_desc', label: 'Action', sub: 'descending', icon: <ArrowDownAZ className="size-4" />, sortBy: 'action', sortOrder: 'desc' as const },
    { value: 'action_asc', label: 'Action', sub: 'ascending', icon: <ArrowUpAZ className="size-4" />, sortBy: 'action', sortOrder: 'asc' as const },
    { value: 'user_desc', label: 'User', sub: 'descending', icon: <ArrowDownAZ className="size-4" />, sortBy: 'user', sortOrder: 'desc' as const },
    { value: 'user_asc', label: 'User', sub: 'ascending', icon: <ArrowUpAZ className="size-4" />, sortBy: 'user', sortOrder: 'asc' as const },
    { value: 'entity_desc', label: 'Entity', sub: 'descending', icon: <ArrowDownAZ className="size-4" />, sortBy: 'entity', sortOrder: 'desc' as const },
    { value: 'entity_asc', label: 'Entity', sub: 'ascending', icon: <ArrowUpAZ className="size-4" />, sortBy: 'entity', sortOrder: 'asc' as const },
    { value: 'newest_desc', label: 'Newest', sub: 'descending', icon: <CalendarArrowDown className="size-4" />, sortBy: 'createdAt', sortOrder: 'desc' as const },
    { value: 'newest_asc', label: 'Newest', sub: 'ascending', icon: <CalendarArrowUp className="size-4" />, sortBy: 'createdAt', sortOrder: 'asc' as const },
]

function getUserName(log: AuditLog) {
    return log.actorUsername || log.actorEmail || 'Unknown User'
}

function formatDate(value?: string) {
    if (!value) return { time: '--:--', date: '--' }

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return { time: '--:--', date: value }

    return {
        time: date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        date: date.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }),
    }
}

function actionClass(action: string) {
    const normalized = action.toUpperCase()

    if (normalized === 'CREATE') return 'text-emerald-600'
    if (normalized === 'UPDATE') return 'text-yellow-600'
    if (normalized === 'DELETE') return 'text-red-500'
    if (normalized === 'SET_IMMUTABLE') return 'text-blue-600'
    if (normalized === 'SEED_DATA') return 'text-purple-600'

    return 'text-blue-600'
}

export default function AdminAuditLogPage() {
    const router = useRouter()
    const [page, setPage] = useState(1)
    const [showFilters, setShowFilters] = useState(true)
    const [category, setCategory] = useState('')
    const [action, setAction] = useState('')
    const [user, setUser] = useState('')
    const [appliedCategory, setAppliedCategory] = useState('')
    const [appliedAction, setAppliedAction] = useState('')
    const [appliedUser, setAppliedUser] = useState('')
    const [sortOpen, setSortOpen] = useState(false)
    const [sort, setSort] = useState('newest_desc')
    const [clearConfirmOpen, setClearConfirmOpen] = useState(false)
    const selectedSort = SORT_OPTIONS.find(option => option.value === sort) ?? SORT_OPTIONS[6]

    const filters = useMemo(() => ({
        category: appliedCategory || undefined,
        action: appliedAction || undefined,
        search: appliedUser || undefined,
        sortBy: selectedSort.sortBy,
        sortOrder: selectedSort.sortOrder,
    }), [appliedAction, appliedCategory, appliedUser, selectedSort])

    const { data, error, isLoading, isError } = useAuditLogs(page, LIMIT, filters)
    const { mutate: deleteLog } = useDeleteAuditLog()
    const { mutate: clearLogs, isPending: isClearing } = useClearAuditLogs()

    const totalPages = data?.metadata.totalPages ?? 1
    const total = data?.metadata.total ?? 0
    const from = total === 0 ? 0 : (page - 1) * LIMIT + 1
    const to = Math.min(page * LIMIT, total)

    const handleApply = () => {
        setAppliedCategory(category)
        setAppliedAction(action)
        setAppliedUser(user)
        setPage(1)
    }

    const handleClear = () => {
        setCategory('')
        setAction('')
        setUser('')
        setAppliedCategory('')
        setAppliedAction('')
        setAppliedUser('')
        setPage(1)
    }

    return (
        <div className="flex flex-col gap-6 p-6">
            <p className="pb-4 font-mono text-sm text-gray-400 border-b border-gray-200">Audit Log</p>

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-sm text-gray-700">
                    <span>{from} - {to} of {total}</span>
                    <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="flex items-center justify-center size-10 bg-gray-200 hover:bg-gray-300 disabled:opacity-40"
                    >
                        <ChevronLeft className="size-4" />
                    </button>
                    <span className="flex items-center h-10 px-5 text-gray-400 bg-gray-100">Page {page} of {totalPages}</span>
                    <button
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="flex items-center justify-center size-10 bg-gray-200 hover:bg-gray-300 disabled:opacity-40"
                    >
                        <ChevronRight className="size-4" />
                    </button>
                </div>

                <button
                    onClick={() => setClearConfirmOpen(true)}
                    disabled={isClearing}
                    className="flex items-center gap-2 px-4 py-3 font-mono text-sm text-white transition-colors bg-red-500 hover:bg-red-600 disabled:opacity-50"
                >
                    <ServerCrash className="size-4" />
                    Clear All Logs
                </button>
            </div>

            <div className="bg-white border border-gray-200">
                <div className="flex items-center justify-between px-4 py-3 bg-blue-600">
                    <div className="flex items-center gap-2 font-mono text-sm font-semibold text-white">
                        <SlidersHorizontal className="size-4" />
                        Search & Filters
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center gap-1 font-mono text-sm text-white hover:opacity-80"
                    >
                        <ChevronsDownUp className="size-4" />
                        {showFilters ? 'Hide' : 'Show'}
                    </button>
                </div>

                {showFilters && (
                    <div className="flex flex-col gap-4 p-4">
                        <div className="grid grid-cols-3 gap-3">
                            <div className="relative">
                                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-3 pr-10 font-mono text-sm text-gray-400 bg-white border border-gray-200 outline-none appearance-none focus:border-blue-400">
                                    <option value="">Category</option>
                                    <option value="DIPLOMA">Diploma</option>
                                    <option value="EXAM">Exam</option>
                                    <option value="QUESTION">Question</option>
                                    <option value="USER">User</option>
                                    <option value="SYSTEM">System</option>
                                </select>
                                <ChevronsUpDown className="absolute text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2 size-4" />
                            </div>

                            <div className="relative">
                                <select value={action} onChange={(e) => setAction(e.target.value)} className="w-full px-3 py-3 pr-10 font-mono text-sm text-gray-400 bg-white border border-gray-200 outline-none appearance-none focus:border-blue-400">
                                    <option value="">Action</option>
                                    <option value="CREATE">Create</option>
                                    <option value="UPDATE">Update</option>
                                    <option value="DELETE">Delete</option>
                                    <option value="SET_IMMUTABLE">Set Immutable</option>
                                    <option value="SEED_DATA">Seed Data</option>
                                </select>
                                <ChevronsUpDown className="absolute text-gray-400 -translate-y-1/2 pointer-events-none right-3 top-1/2 size-4" />
                            </div>

                            <div className="relative">
                                <input
                                    value={user}
                                    onChange={(e) => setUser(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleApply()}
                                    placeholder="User"
                                    className="w-full px-3 py-3 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-8">
                            <button onClick={handleClear} className="px-4 py-2 font-mono text-sm text-gray-800 hover:bg-gray-100">
                                Clear
                            </button>
                            <button onClick={handleApply} className="px-8 py-2 font-mono text-sm text-gray-900 bg-gray-200 hover:bg-gray-300">
                                Apply
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-white border border-gray-200">
                <div className="grid grid-cols-[120px_250px_1fr_180px_64px] gap-4 px-4 py-3 font-mono text-sm text-white bg-blue-600">
                    <span>Action</span>
                    <span>User</span>
                    <span>Entity</span>
                    <span>Time</span>
                    <div className="relative flex justify-end">
                        <button onClick={() => setSortOpen(!sortOpen)} className="flex items-center gap-1 hover:opacity-80">
                            Sort
                            <ArrowDownWideNarrow className="size-4" />
                        </button>

                        {sortOpen && (
                            <div className="absolute right-0 z-20 w-64 py-1 text-gray-900 bg-white border border-gray-200 shadow-md top-8">
                                {SORT_OPTIONS.map(option => (
                                    <button
                                        key={option.value}
                                        onClick={() => {
                                            setSort(option.value)
                                            setSortOpen(false)
                                            setPage(1)
                                        }}
                                        className={`flex items-center w-full gap-3 px-4 py-3 font-mono text-sm text-left hover:bg-blue-50 ${sort === option.value ? 'bg-blue-50' : ''}`}
                                    >
                                        {option.icon}
                                        <span>
                                            {option.label}
                                            <span className="text-xs text-gray-500"> ({option.sub})</span>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20 font-mono text-sm text-blue-600 animate-pulse">Loading...</div>
                ) : isError ? (
                    <div className="flex items-center justify-center py-20 font-mono text-sm text-red-500">
                        {error instanceof Error ? error.message : 'Failed to load audit logs'}
                    </div>
                ) : data?.data.length === 0 ? (
                    <div className="flex items-center justify-center py-20 font-mono text-sm text-gray-400">No audit logs found</div>
                ) : (
                    data?.data.map((log) => {
                        const date = formatDate(log.createdAt)

                        return (
                            <div key={log.id} className="grid grid-cols-[120px_250px_1fr_180px_64px] gap-4 px-4 py-3 border-t border-gray-100 items-center hover:bg-gray-50">
                                <div className="flex flex-col">
                                    <span className={`font-mono text-sm font-bold uppercase ${actionClass(log.action)}`}>{log.action}</span>
                                    <span className="font-mono text-xs text-gray-400">Method: {log.httpMethod}</span>
                                </div>

                                <div className="flex flex-col min-w-0">
                                    <span className="font-mono text-sm font-semibold text-gray-800 truncate">{getUserName(log)}</span>
                                    <span className="font-mono text-xs text-gray-400 truncate">{log.actorEmail}</span>
                                    <span className={`font-mono text-xs ${log.actorRole?.toLowerCase().includes('super') ? 'text-red-500' : 'text-blue-600'}`}>
                                        {log.actorRole}
                                    </span>
                                </div>

                                <div className="flex flex-col min-w-0">
                                    <span className="font-mono text-base text-gray-800">{log.entityType ?? log.category}</span>
                                    <span className="flex items-center gap-1 font-mono text-sm text-gray-400 truncate">
                                        {log.entityId ?? log.id}
                                        <ExternalLink className="size-3 shrink-0" />
                                    </span>
                                </div>

                                <div className="flex flex-col font-mono text-sm text-gray-900">
                                    <span>{date.time}</span>
                                    <span>{date.date}</span>
                                </div>

                                <DropdownMenu>
                                    <DropdownMenuTrigger className="flex items-center justify-center w-8 h-8 transition-colors bg-gray-200 hover:bg-gray-300">
                                        <Ellipsis className="text-gray-700 size-4" />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-40 bg-white border border-gray-200">
                                        <DropdownMenuItem
                                            onClick={() => router.push(`/admin/audit-log/${log.id}`)}
                                            className="flex items-center gap-2 px-3 py-3 font-mono text-sm cursor-pointer"
                                        >
                                            <Eye className="text-emerald-500 size-4" />
                                            View
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => deleteLog(log.id)} className="flex items-center gap-2 px-3 py-3 font-mono text-sm cursor-pointer">
                                            <Trash2 className="text-red-500 size-4" />
                                            Delete
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        )
                    })
                )}
            </div>

            {clearConfirmOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/55 backdrop-blur-xs">
                    <div className="w-[504px] bg-white shadow-xl">
                        <div className="flex justify-end px-4 pt-4">
                            <button
                                onClick={() => setClearConfirmOpen(false)}
                                className="flex items-center justify-center text-gray-500 transition-colors size-7 hover:text-gray-900"
                                aria-label="Close confirmation"
                            >
                                <X className="size-5" />
                            </button>
                        </div>

                        <div className="flex flex-col items-center px-9 pt-6 pb-12 text-center">
                            <div className="flex items-center justify-center rounded-full size-28 bg-red-50">
                                <div className="flex items-center justify-center rounded-full size-20 bg-red-100">
                                    <AlertTriangle className="text-red-500 size-10" />
                                </div>
                            </div>

                            <h2 className="mt-9 font-mono text-lg text-red-600">
                                Are you sure you want to clear all logs?
                            </h2>
                            <p className="mt-3 font-mono text-sm text-gray-500">
                                This action is permanent and cannot be undone.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 px-7 py-6 border-t border-gray-200">
                            <button
                                onClick={() => setClearConfirmOpen(false)}
                                className="px-6 py-3 font-mono text-sm text-gray-900 transition-colors bg-gray-200 hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => clearLogs(undefined, { onSuccess: () => setClearConfirmOpen(false) })}
                                disabled={isClearing}
                                className="px-6 py-3 font-mono text-sm font-semibold text-white transition-colors bg-red-600 hover:bg-red-700 disabled:opacity-50"
                            >
                                {isClearing ? 'Clearing...' : 'Yes, clear'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
