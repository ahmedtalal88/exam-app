import { useMutation } from "@tanstack/react-query";
import { getSession, signOut } from 'next-auth/react'
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function useChangePassword() {
    const router = useRouter()
    return useMutation({
        mutationFn: async (data: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
            const session = await getSession();
            const response = await fetch(`${process.env.NEXT_PUBLIC_API}/api/users/change-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.token ?? ''}`,
                },
                body: JSON.stringify(data),
            });
            const payload = await response.json();
            if (!response.ok) throw new Error(payload.message || 'Failed to change password');
            return payload;
        },
        onSuccess: async () => {
            toast.success('Password updated successfully')
            await signOut({ redirect: false })
            router.push('/login')
        },
        onError: (err: Error) => {
            toast.error(err.message);
        },
    });
}