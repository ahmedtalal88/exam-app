import { useMutation } from "@tanstack/react-query";
import { getSession } from "next-auth/react";
import { toast } from "sonner";

export function useRequestEmailChange() {
    return useMutation({
        mutationFn: async (newEmail: string) => {
            const session = await getSession();
            const response = await fetch(`${process.env.NEXT_PUBLIC_API}/api/users/email/request`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.token ?? ''}`,
                },
                body: JSON.stringify({ newEmail }),
            });
            const payload = await response.json();
            if (!response.ok) throw new Error(payload.message || 'Failed to send code');
            return payload;
        },
        onError: (err: Error) => toast.error(err.message),
    });
}

export function useConfirmEmailChange() {
    return useMutation({
        mutationFn: async (code: string) => {
            const session = await getSession();
            const response = await fetch(`${process.env.NEXT_PUBLIC_API}/api/users/email/confirm`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.token ?? ''}`,
                },
                body: JSON.stringify({ code }),
            });
            const payload = await response.json();
            if (!response.ok) throw new Error(payload.message || 'Failed to confirm email');
            return payload;
        },
        onSuccess: () => toast.success('Email changed successfully'),
        onError: (err: Error) => toast.error(err.message),
    });
}