import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getSession } from "next-auth/react";
import { toast } from "sonner";

export default function useUpdateProfile() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: { firstName: string; lastName: string; phone: string }) => {
            const session = await getSession();
            const response = await fetch(`${process.env.NEXT_PUBLIC_API}/api/users/profile`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.token ?? ''}`,
                },
                body: JSON.stringify(data),
            });
            const payload = await response.json();
            if (!response.ok) throw new Error(payload.message || 'Failed to update profile');
            return payload.user;
        },
        onSuccess: () => {
            toast.success('Profile updated successfully');
            queryClient.invalidateQueries({ queryKey: ['profile'] });
        },
        onError: (err: Error) => {
            toast.error(err.message);
        },
    });
}