'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { GraduationCap, BookOpen, UserRound, LayoutList, EllipsisVertical, LogOut, FolderCode, LayoutGrid } from 'lucide-react'
import { getSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import useLogout from '@/app/[locale]/(auth)/logout/_hooks/use-logout'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Image from 'next/image'

const NAV_LINKS = [
    { href: '/admin/diplomas', label: 'Diplomas', icon: GraduationCap },
    { href: '/admin/exams', label: 'Exams', icon: BookOpen },
    { href: '/admin/account', label: 'Account Settings', icon: UserRound },
    { href: '/admin/audit-log', label: 'Audit Log', icon: LayoutList },
]

export default function AdminSidebar() {
    const pathname = usePathname()
    const router = useRouter()
    const { logout } = useLogout()
    const [user, setUser] = useState<{ firstName?: string; email?: string; profilePhoto?: string } | null>(null)

    useEffect(() => {
        getSession().then((session) => {
            if (session?.user) {
                setUser({
                    firstName: session.user.firstName,
                    email: session.user.email,
                    profilePhoto: session.user.profilePhoto,
                })
            }
        })
    }, [])

    return (
        <aside className="flex flex-col gap-15 items-start p-10 bg-gray-800 h-full w-90.5 shrink-0">
            {/* Logo */}
            <div className="flex flex-col gap-2">
                <Image
                    src="/folder-code.svg"
                    alt="Exam App"
                    width={40}
                    height={40}
                    className="object-contain"
                /><div className="flex items-center gap-2">
                    <FolderCode className="text-white size-7" />
                    <span className="font-mono text-lg font-semibold text-white">Exam App</span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex flex-col justify-between flex-1 w-full min-h-0 ">
                <div className="flex flex-col w-full gap-1">
                    {NAV_LINKS.map(({ href, label, icon: Icon }) => {
                        const isActive = pathname === href || pathname.startsWith(href) ||
                            pathname.includes(href.replace('/admin', ''))
                        return (
                            <Link
                                key={href}
                                href={href}
                                className={`flex items-center gap-3 px-4 py-3 w-full transition-colors font-mono text-sm
    ${isActive
                                        ? 'text-white bg-gray-50/10 border border-gray-400'
                                        : 'text-gray-400 hover:text-white'
                                    }`}
                                style={isActive ? { background: '#2a3244' } : {}}
                            >
                                <Icon className="size-5 shrink-0" />
                                {label}
                            </Link>
                        )
                    })}
                </div>

                {/* User info */}
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                        <div className="size-[54px] rounded-sm border border-blue-500 overflow-hidden shrink-0 bg-gray-700">
                            {user?.profilePhoto ? (
                                <Image src={user.profilePhoto} alt={user.firstName ?? ''} className="object-cover size-full" />
                            ) : (
                                <div className="flex items-center justify-center text-xl font-bold text-blue-400 size-full">
                                    {user?.firstName?.[0]?.toUpperCase() ?? '?'}
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col overflow-hidden">
                            <span className="font-mono text-sm font-medium text-blue-400 truncate">
                                {user?.firstName ?? 'Loading...'}
                            </span>
                            <span className="font-mono text-xs text-gray-400 truncate">
                                {user?.email ?? ''}
                            </span>
                        </div>
                    </div>

                    <DropdownMenu>
                        <DropdownMenuTrigger className="flex items-center justify-center transition-colors rounded size-7 hover:bg-white/10">
                            <EllipsisVertical className="size-[18px] text-gray-400" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40 bg-white border border-gray-200">
                            <DropdownMenuItem
                                onClick={() => router.push('/admin/account')}
                                className="flex items-center gap-2 font-mono text-sm cursor-pointer hover:bg-gray-100"
                            >
                                <UserRound className="mr-2 size-4" />
                                Account
                            </DropdownMenuItem>

                            <DropdownMenuItem
                                onClick={() => router.push('/admin/diplomas')}
                                className="flex items-center gap-2 font-mono text-sm cursor-pointer hover:bg-gray-100"
                            >
                                <LayoutGrid className="mr-2 size-4" />
                                Application
                            </DropdownMenuItem>

                            <div className="my-1 border-t" />

                            <DropdownMenuItem onClick={logout} className="flex items-center gap-2 font-mono text-sm text-red-500 cursor-pointer ">
                                <LogOut className="mr-2 size-4" />
                                Logout
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </nav>
        </aside>
    )
}