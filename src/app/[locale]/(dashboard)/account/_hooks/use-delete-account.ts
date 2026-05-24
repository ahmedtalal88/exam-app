import { useMutation } from "@tanstack/react-query";
import { getSession } from "next-auth/react";
import { toast } from "sonner";

export default function useDeleteAccount() {
    return useMutation({
        mutationFn: async () => {
            const session = await getSession();
            const response = await fetch(`${process.env.NEXT_PUBLIC_API}/api/users/account`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.token ?? ''}`,
                },
            });
            const payload = await response.json();


            if (!response.ok) throw new Error(payload.message || 'Failed to delete account');

            return payload;
        },
        onSuccess: () => toast.success('Account deleted successfully'),
        onError: (err: Error) => toast.error(err.message),
    });
}