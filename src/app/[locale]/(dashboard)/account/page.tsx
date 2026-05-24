'use client'
import { useState, useEffect } from 'react'
import { ChevronLeft, UserRound, Lock, LogIn, Eye, EyeOff } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { PhoneInput } from '@/components/ui/phone-input'
import { toast } from 'sonner'
import { UserProfile } from './_hooks/use-profile'
import useUpdateProfile from './_hooks/use-update-profile'
import useChangePassword from './_hooks/use-change-password'
import useLogout from '@/app/[locale]/(auth)/logout/_hooks/use-logout'
import { getSession } from 'next-auth/react'
import ChangeEmailModal from './_components/change-email-modal'
import DeleteAccountModal from './_components/delete-account-modal'


type Tab = 'profile' | 'password'

export default function AccountPage() {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState<Tab>('profile')
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfile()
    const { mutate: changePassword, isPending: isChangingPassword } = useChangePassword()
    const { logout } = useLogout()

    // Profile form
    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [phone, setPhone] = useState('')
    //Email <field></field>
    const [showChangeEmail, setShowChangeEmail] = useState(false)

    const [showDeleteAccount, setShowDeleteAccount] = useState(false)
    // Password form
    const [showCurrent, setShowCurrent] = useState(false)
    const [showNew, setShowNew] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    useEffect(() => {
        getSession().then((session) => {
            if (session?.user) {
                setProfile({
                    ...session.user,
                    phone: session.user.phone?.startsWith('+')
                        ? session.user.phone
                        : `+2${session.user.phone}`,
                })
            }
        })
    }, [])

    const handleSaveProfile = () => {
        updateProfile({ firstName, lastName, phone })
    }

    const handleChangePassword = () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.error('Please fill in all fields')
            return
        }
        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match')
            return
        }
        changePassword({ currentPassword, newPassword, confirmPassword })
    }
    return (
        <div className="flex flex-col min-h-full gap-8 p-6 bg-gray-50 ">
            {/* Breadcrumb */}
            <p className="text-sm text-gray-400">Account</p>

            {/* Header */}
            <div className="flex items-center gap-0">
                <button
                    onClick={() => router.back()}
                    className="flex items-center justify-center bg-white border border-blue-600 text-blue-600 h-15 w-12.5 hover:bg-blue-50 transition-colors shrink-0"
                >
                    <ChevronLeft className="size-5" />
                </button>
                <div className="flex items-center flex-1 gap-4 px-6 py-4 bg-blue-600 h-15">
                    <UserRound className="text-white size-6 shrink-0" />
                    <h1 className="font-mono text-xl font-bold text-white">Account Settings</h1>
                </div>
            </div>

            {/* Content */}
            <div className="flex flex-1 gap-6 bg-gray-50 ">
                {/* Sidebar tabs */}
                <div className="flex flex-col gap-2 p-4 bg-white w-55 shrink-0 ">
                    <button
                        onClick={() => setActiveTab('profile')}
                        className={`flex items-center gap-3 px-4 py-3 text-sm font-mono transition-colors
                            ${activeTab === 'profile'
                                ? 'bg-blue-50 border border-blue-200 text-blue-600'
                                : 'text-gray-500 hover:bg-gray-100'
                            }`}
                    >
                        <UserRound className="size-4" />
                        Profile
                    </button>
                    <button
                        onClick={() => setActiveTab('password')}
                        className={`flex items-center gap-3 px-4 py-3 text-sm font-mono transition-colors
                            ${activeTab === 'password'
                                ? 'bg-blue-50 border border-blue-200 text-blue-600'
                                : 'text-gray-500 hover:bg-gray-100'
                            }`}
                    >
                        <Lock className="size-4" />
                        Change Password
                    </button>

                    {/* Logout */}
                    <button
                        onClick={logout}
                        className="flex items-center gap-3 px-4 py-3 mt-auto font-mono text-sm text-red-500 transition-colors bg-red-50 hover:bg-red-100"
                    >
                        <LogIn className="size-4" />
                        Logout
                    </button>
                </div>

                {/* Form */}
                {!profile ? (
                    <div className="flex items-center justify-center flex-1">
                        <div className="font-mono text-blue-600 animate-pulse">Loading...</div>
                    </div>
                ) : activeTab === 'profile' ? (
                    <div className="flex flex-col flex-1 gap-4 p-4 bg-white">
                        {/* First & Last name */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1">
                                <label className="font-mono text-sm text-gray-600">First name</label>
                                <input
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    className="px-3 py-2 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="font-mono text-sm text-gray-600">Last name</label>
                                <input
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    className="px-3 py-2 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400"
                                />
                            </div>
                        </div>

                        {/* Username - readonly */}
                        <div className="flex flex-col gap-1">
                            <label className="font-mono text-sm text-gray-600">Username</label>
                            <input
                                value={profile?.username ?? ''}
                                readOnly
                                className="px-3 py-2 font-mono text-sm text-gray-400 border border-gray-200 outline-none cursor-not-allowed bg-gray-50"
                            />
                        </div>

                        {/* Email */}
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between">
                                <label className="font-mono text-sm text-gray-600">Email</label>
                                <button
                                    onClick={() => setShowChangeEmail(true)}
                                    className="flex items-center gap-1 font-mono text-xs text-blue-600 hover:underline"
                                >
                                    ✏️ Change
                                </button>
                            </div>
                            <input
                                value={profile?.email ?? ''}
                                readOnly
                                className="px-3 py-2 font-mono text-sm text-gray-400 border border-gray-200 outline-none cursor-not-allowed bg-gray-50"
                            />
                        </div>

                        {/* Phone */}
                        <div className="flex flex-col gap-1">
                            <label className="font-mono text-sm text-gray-600">Phone</label>
                            <PhoneInput
                                value={phone}
                                onChange={setPhone}
                                className="font-mono text-sm border border-gray-200"
                            />
                        </div>

                        {/* Buttons */}
                        <div className="grid grid-cols-2 gap-4 mt-4">
                            <button
                                onClick={() => setShowDeleteAccount(true)}
                                className="py-3 font-mono text-sm text-red-500 transition-colors bg-red-50 hover:bg-red-100"
                            >
                                Delete My Account
                            </button>
                            <button
                                onClick={handleSaveProfile}
                                disabled={isUpdating}
                                className="py-3 font-mono text-sm text-white transition-colors bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isUpdating ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col flex-1 gap-6 p-6 bg-white">
                        {/* Current Password */}
                        <div className="flex flex-col gap-1">
                            <label className="font-mono text-sm text-gray-600">Current Password</label>
                            <div className="relative">
                                <input
                                    type={showCurrent ? 'text' : 'password'}
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-3 py-3 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400 pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowCurrent(!showCurrent)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                >
                                    {showCurrent ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                                </button>
                            </div>
                        </div>

                        {/* New Password */}
                        <div className="flex flex-col gap-1">
                            <label className="font-mono text-sm text-gray-600">New Password</label>
                            <div className="relative">
                                <input
                                    type={showNew ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-3 py-3 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400 pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowNew(!showNew)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                >
                                    {showNew ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                                </button>
                            </div>
                        </div>

                        {/* Confirm New Password */}
                        <div className="flex flex-col gap-1">
                            <label className="font-mono text-sm text-gray-600">Confirm New Password</label>
                            <div className="relative">
                                <input
                                    type={showConfirm ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-3 py-3 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400 pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirm(!showConfirm)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                                >
                                    {showConfirm ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                                </button>
                            </div>
                        </div>

                        {/* Update Button */}
                        <button
                            onClick={handleChangePassword}
                            disabled={isChangingPassword}
                            className="w-full py-3 font-mono text-sm text-white transition-colors bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                        >
                            {isChangingPassword ? 'Updating...' : 'Update Password'}
                        </button>
                    </div>
                )}
            </div>
            {showChangeEmail && (
                <ChangeEmailModal
                    onClose={() => setShowChangeEmail(false)}
                    onSuccess={(newEmail) => setProfile((prev) => prev ? { ...prev, email: newEmail } : prev)}
                />
            )}
            {/* Delete Account Modal */}
            {showDeleteAccount && (
                <DeleteAccountModal onClose={() => setShowDeleteAccount(false)} />
            )}
        </div>

    )
}