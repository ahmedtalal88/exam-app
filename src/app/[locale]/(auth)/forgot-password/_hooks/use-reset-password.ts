import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { JSON_HEADER } from '@/lib/constants/constant.api'
import { useLocale } from 'next-intl'

type ResetPasswordPayload = {
    token: string
    newPassword: string
    confirmPassword: string
}

export default function useResetPassword() {
    const router = useRouter()
    const locale = useLocale()
    const { isPending, error, mutate } = useMutation({
        mutationFn: async (payload: ResetPasswordPayload) => {
            // Submit new password with reset token
            const response = await fetch(`${process.env.NEXT_PUBLIC_API}/api/auth/reset-password`, {
                method: 'POST',
                body: JSON.stringify({
                    token: payload.token,
                    newPassword: payload.newPassword,
                    confirmPassword: payload.confirmPassword,
                }),
                headers: { ...JSON_HEADER },
            })

            const data = await response.json()
            if (!response.ok) throw new Error(data.message || 'Failed to reset password')
            return data
        },
        onSuccess: () => {
            toast.success('Password has been reset successfully')
            // Redirect to login after success
            router.push(`/${locale}/login`)
        },
        onError: (err: Error) => {
            toast.error(err.message || 'Failed to reset password')
        },
    })

    return { isPending, error, resetPassword: mutate }
}