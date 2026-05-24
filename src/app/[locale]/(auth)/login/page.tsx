import React from 'react'
import LoginForm from './_components/login-form'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'


export default async function LoginPage() {
    const t = await getTranslations('auth.login')


    return (
        <main className='flex flex-col items-center justify-center min-h-screen bg-white'>
            <div className='flex flex-col w-full max-w-sm md:max-w-md '>
                {/* Heading */}
                <h1 className='text-2xl font-bold text-gray-800 font-inter md:text-3xl mt-38'>
                    {t('title')}
                </h1>

                {/* Form */}
                <LoginForm />
            </div>

            {/* Footer */}
            <footer className='pb-6'>
                <p className='text-sm text-gray-500'>
                    {t('noAccount')}{" "}
                    <Link href='/register' className='text-blue-600'>{t('createAccount')}</Link>
                </p>
            </footer>
        </main>
    )
}