'use client'
import { X, AlertTriangle } from 'lucide-react'
import useDeleteAccount from '../_hooks/use-delete-account'
import useLogout from '@/app/[locale]/(auth)/logout/_hooks/use-logout'

type Props = {
    onClose: () => void
}

export default function DeleteAccountModal({ onClose }: Props) {
    const { mutate: deleteAccount, isPending } = useDeleteAccount()
    const { logout } = useLogout()

    const handleDelete = () => {
        deleteAccount(undefined, {
            onSuccess: () => {
                onClose()
                logout()
            }
        })
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="relative w-full max-w-lg p-10 mx-4 bg-white shadow-lg">


                <button
                    onClick={onClose}
                    disabled={isPending}
                    className="absolute text-gray-400 top-4 right-4 hover:text-gray-600 disabled:opacity-50"
                >
                    <X className="size-5" />
                </button>

                <div className="flex flex-col items-center mt-4">
                    <div className="flex items-center justify-center rounded-full size-20 bg-red-50">
                        <div className="flex items-center justify-center bg-red-100 rounded-full size-14">
                            <AlertTriangle className="text-red-600 size-6" strokeWidth={2} />
                        </div>
                    </div>

                    <h2 className="mt-6 font-mono text-center text-red-600 text-md">
                        Are you sure you want to delete your account?
                    </h2>
                    <p className="mt-2 font-mono text-sm text-center text-gray-500">
                        This action is permanent and cannot be undone.
                    </p>

                    <div className="flex w-full gap-4 mt-8">
                        <button
                            onClick={onClose}
                            disabled={isPending}
                            className="flex-1 py-3 font-mono text-sm font-medium text-gray-700 transition-colors bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleDelete}
                            disabled={isPending}
                            className="flex items-center justify-center flex-1 py-3 font-mono text-sm font-medium text-white transition-colors bg-red-600 hover:bg-red-700 disabled:opacity-50"
                        >
                            {isPending ? 'Deleting...' : 'Yes, delete'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}