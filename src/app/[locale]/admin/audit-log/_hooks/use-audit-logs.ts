import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getSession } from 'next-auth/react'
import { toast } from 'sonner'

export type AuditLog = {
    id: string
    createdAt: string
    actorUserId: string
    actorUsername: string
    actorEmail: string
    actorRole: string
    category: string
    action: string
    entityType: string
    entityId?: string
    metadata?: Record<string, unknown>
    ipAddress?: string
    userAgent?: string
    httpMethod: string
    path: string
}

export type AuditLogsResponse = {
    data: AuditLog[]
    metadata: {
        page: number
        limit: number
        total: number
        totalPages: number
    }
}

type AuditLogFilters = {
    category?: string
    action?: string
    actorUserId?: string
    search?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
}

type AuditLogsPayload = Partial<AuditLogsResponse> & {
    logs?: AuditLog[]
    page?: number
    limit?: number
    total?: number
    totalPages?: number
}

type AuditLogsApiResponse = AuditLogsPayload & {
    payload?: AuditLogsPayload
}

type AuditLogApiResponse = {
    payload?: {
        auditLog?: AuditLog
    }
    auditLog?: AuditLog
}

function normalizePayload(json: AuditLogsApiResponse): AuditLogsResponse {
    const payload = json.payload ?? json

    return {
        data: payload.data ?? payload.logs ?? [],
        metadata: payload.metadata ?? {
            page: payload.page ?? 1,
            limit: payload.limit ?? 20,
            total: payload.total ?? 0,
            totalPages: payload.totalPages ?? 1,
        },
    }
}

async function fetchAuditLogs(page: number, limit: number, filters: AuditLogFilters): Promise<AuditLogsResponse> {
    const session = await getSession()
    const params = new URLSearchParams({ page: String(page), limit: String(limit) })

    if (filters.category) params.append('category', filters.category)
    if (filters.action) params.append('action', filters.action)
    if (filters.actorUserId) params.append('actorUserId', filters.actorUserId)
    if (filters.search) params.append('search', filters.search.trim())
    if (filters.sortBy) params.append('sortBy', filters.sortBy)
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder)
    const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/admin/audit-logs?${params}`, {
        headers: { Authorization: `Bearer ${session?.token ?? ''}` },
    })

    const json = await res.json()
    if (!res.ok) throw new Error(json.message || 'Failed to fetch audit logs')

    return normalizePayload(json)
}

async function fetchAuditLog(id: string): Promise<AuditLog> {
    const session = await getSession()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/admin/audit-logs/${id}`, {
        headers: { Authorization: `Bearer ${session?.token ?? ''}` },
    })

    const json: AuditLogApiResponse & { message?: string } = await res.json()
    if (!res.ok) throw new Error(json.message || 'Failed to fetch audit log')

    const auditLog = json.payload?.auditLog ?? json.auditLog
    if (!auditLog) throw new Error('Audit log entry not found')

    return auditLog
}

async function deleteAuditLog(id: string) {
    const session = await getSession()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/admin/audit-logs/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${session?.token ?? ''}` },
    })

    const json = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(json.message || 'Failed to delete audit log')
    return json
}

async function clearAuditLogs() {
    const session = await getSession()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API}/api/admin/audit-logs`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${session?.token ?? ''}` },
    })

    const json = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(json.message || 'Failed to clear audit logs')
    return json
}

export default function useAuditLogs(page: number, limit = 20, filters: AuditLogFilters = {}) {
    return useQuery({
        queryKey: ['audit-logs', page, limit, filters],
        queryFn: () => fetchAuditLogs(page, limit, filters),
    })
}

export function useAuditLog(id: string) {
    return useQuery({
        queryKey: ['audit-log', id],
        queryFn: () => fetchAuditLog(id),
        enabled: Boolean(id),
    })
}

export function useDeleteAuditLog() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: deleteAuditLog,
        onSuccess: () => {
            toast.success('Audit log deleted successfully')
            queryClient.invalidateQueries({ queryKey: ['audit-logs'] })
        },
        onError: (err: Error) => toast.error(err.message),
    })
}

export function useClearAuditLogs() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: clearAuditLogs,
        onSuccess: () => {
            toast.success('All audit logs cleared successfully')
            queryClient.invalidateQueries({ queryKey: ['audit-logs'] })
        },
        onError: (err: Error) => toast.error(err.message),
    })
}
