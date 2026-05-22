'use client'

import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { ExternalLink, Trash2 } from 'lucide-react'
import { useAuditLog, useDeleteAuditLog } from '../_hooks/use-audit-logs'

function titleCase(value?: string) {
    if (!value) return 'Unknown'
    return value
        .toLowerCase()
        .split(/[_\s-]+/)
        .filter(Boolean)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
}

function actionClass(action?: string) {
    const normalized = action?.toUpperCase()

    if (normalized === 'CREATE') return 'text-emerald-600'
    if (normalized === 'UPDATE') return 'text-yellow-600'
    if (normalized === 'DELETE') return 'text-red-500'
    if (normalized === 'SET_IMMUTABLE') return 'text-blue-600'
    if (normalized === 'SEED_DATA') return 'text-purple-600'

    return 'text-blue-600'
}

function formatDate(value?: string) {
    if (!value) return '--'

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value

    const time = date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
    })
    const day = date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    })

    return `${time}  |  ${day}`
}

function metadataText(metadata?: Record<string, unknown>) {
    if (!metadata || Object.keys(metadata).length === 0) return '{}'

    return JSON.stringify(metadata, null, 2)
        .replace(/^{\n?/, '')
        .replace(/\n?}$/, '')
}

export default function AdminAuditLogDetailsPage() {
    const { id } = useParams<{ id: string }>()
    const router = useRouter()
    const { data: log, error, isLoading, isError } = useAuditLog(id)
    const { mutate: deleteLog, isPending: isDeleting } = useDeleteAuditLog()

    const title = log
        ? `${titleCase(log.entityType)} ${titleCase(log.action)} By ${log.actorUsername || log.actorEmail}`
        : 'Audit Log Details'

    const updatedFields = log?.metadata && typeof log.metadata === 'object'
        ? Object.keys(log.metadata).join(', ')
        : '--'

    const handleDelete = () => {
        deleteLog(id, {
            onSuccess: () => router.push('/admin/audit-log'),
        })
    }

    return (
        <div className="flex flex-col gap-6 p-6">
            <div className="pb-4 font-mono text-sm border-b border-gray-200">
                <Link href="/admin/audit-log" className="text-gray-400 hover:text-gray-600">
                    Audit Log
                </Link>
                <span className="px-2 text-gray-400">/</span>
                <span className="text-blue-600">{title}</span>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-20 font-mono text-sm text-blue-600 animate-pulse">
                    Loading...
                </div>
            ) : isError ? (
                <div className="flex items-center justify-center py-20 font-mono text-sm text-red-500">
                    {error instanceof Error ? error.message : 'Failed to load audit log'}
                </div>
            ) : log && (
                <>
                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="font-sans text-xl font-bold text-gray-950">{title}</h1>
                            <p className="font-mono text-sm text-gray-400">
                                Entity:{' '}
                                <span className="underline">
                                    {titleCase(log.entityType)} [{log.entityId ?? log.id}]
                                </span>
                                <ExternalLink className="inline ml-1 size-3" />
                            </p>
                        </div>

                        <button
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="flex items-center gap-2 px-5 py-3 font-mono text-sm text-white transition-colors bg-red-600 hover:bg-red-700 disabled:opacity-50"
                        >
                            <Trash2 className="size-4" />
                            {isDeleting ? 'Deleting...' : 'Delete'}
                        </button>
                    </div>

                    <div className="p-4 bg-white border border-gray-100">
                        <dl className="flex flex-col gap-5 font-mono text-sm text-gray-900">
                            <div>
                                <dt className="text-gray-400">Action</dt>
                                <dd className={`mt-1 font-bold uppercase ${actionClass(log.action)}`}>{log.action}</dd>
                            </div>

                            <div>
                                <dt className="text-gray-400">Method</dt>
                                <dd className="mt-2">{log.httpMethod}</dd>
                            </div>

                            <div>
                                <dt className="text-gray-400">User</dt>
                                <dd className="mt-2">{log.actorUsername || log.actorEmail}</dd>
                                <dd className="mt-1 text-xs text-gray-500">Email: {log.actorEmail}</dd>
                                <dd className="mt-1 text-xs text-gray-500">IP Address: {log.ipAddress ?? '--'}</dd>
                                <dd className="mt-1 text-xs text-gray-500">
                                    Role:{' '}
                                    <span className={log.actorRole.toLowerCase().includes('super') ? 'text-red-500' : 'text-blue-600'}>
                                        {titleCase(log.actorRole)}
                                    </span>
                                </dd>
                            </div>

                            <div>
                                <dt className="text-gray-400">Entity</dt>
                                <dd className="mt-2">
                                    {titleCase(log.entityType)}: {log.entityId ?? '--'}{' '}
                                    <ExternalLink className="inline ml-1 size-4" />
                                </dd>
                            </div>

                            <div>
                                <dt className="text-gray-400">Date &amp; Time</dt>
                                <dd className="mt-2">{formatDate(log.createdAt)}</dd>
                            </div>

                            <div>
                                <dt className="text-gray-400">Updated Fields</dt>
                                <dd className="mt-2">{updatedFields}</dd>
                            </div>

                            <div>
                                <dt className="text-gray-400">Metadata</dt>
                                <dd className="p-3 mt-2 overflow-x-auto whitespace-pre-wrap bg-gray-200 text-gray-800">
                                    {metadataText(log.metadata)}
                                </dd>
                            </div>
                        </dl>
                    </div>
                </>
            )}
        </div>
    )
}
