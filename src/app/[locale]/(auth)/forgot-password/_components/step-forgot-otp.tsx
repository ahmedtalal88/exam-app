'use client'
import { UseFormReturn } from 'react-hook-form'
import { ForgotPasswordFields } from './forgot-password-stepper'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

type Props = {
    form: UseFormReturn<ForgotPasswordFields>
    onBack: () => void
}

export default function StepForgotOtp({ form, onBack }: Props) {
    const t = useTranslations('auth.forgotPassword')
    const email = form.getValues('email')

    return (
        <div className="flex flex-col w-full gap-6 mt-7">
            {/* Back Button */}
            <button
                type="button"
                onClick={onBack}
                className="flex items-center justify-center transition-colors border rounded-md w-9 h-9 border-border text-muted-foreground hover:text-foreground hover:border-foreground"
            >
                ←
            </button>

            {/* Success Message */}
            <div>
                <h2 className="text-2xl font-bold font-inter">{t('resetSent')}</h2>
                <p className="mt-2 font-mono text-sm leading-relaxed text-muted-foreground">
                    {t('resetSentDesc')}{' '}
                    <span className="text-primary">{email}</span>.
                </p>
                <p className="mt-2 font-mono text-sm leading-relaxed text-muted-foreground">
                    {t('checkInbox')}
                </p>
                <p className="mt-2 font-mono text-sm text-muted-foreground">
                    {t('checkSpam')}
                </p>
            </div>

            {/* Footer Link */}
            <p className="text-sm text-center text-muted-foreground">
                {t('noAccount')}{' '}
                <Link href="/register" className="font-medium text-primary hover:underline">
                    {t('createAccount')}
                </Link>
            </p>
        </div>
    )
}