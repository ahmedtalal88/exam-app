'use client'
import { useForm, UseFormReturn } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { ForgotPasswordFields } from './forgot-password-stepper'
import useForgotPassword from '../_hooks/use-forgot-password'
import SubmissionFeedback from '@/components/shared/submission-feedback'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

const stepSchema = z.object({
    email: z.string().email('Email is invalid'),
})
type StepFields = z.infer<typeof stepSchema>

type Props = {
    form: UseFormReturn<ForgotPasswordFields>
    onNext: () => void
}

export default function StepForgotEmail({ form, onNext }: Props) {
    const t = useTranslations('auth.forgotPassword')
    const { isPending, error, forgotPassword } = useForgotPassword()

    const stepForm = useForm<StepFields>({
        resolver: zodResolver(stepSchema),
        mode: 'onTouched',
        defaultValues: { email: form.getValues('email') },
    })

    const handleNext = stepForm.handleSubmit((values) => {
        form.setValue('email', values.email)
        forgotPassword(values.email, {
            onSuccess: (data) => {
                form.setValue('resetToken', data.resetToken)
                onNext()
            },
        })
    })

    return (
        <Form {...stepForm}>
            <form onSubmit={handleNext} className="flex flex-col w-full gap-4">
                {/* Header */}
                <div className="mt-2 mb-2">
                    <h2 className="mt-8 text-3xl font-bold font-inter">{t('title')}</h2>
                    <p className="mt-2 font-mono text-[16px] text-muted-foreground">
                        {t('subtitle')}
                    </p>
                </div>

                {/* Email Field */}
                <FormField
                    control={stepForm.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>{t('email')}</FormLabel>
                            <FormControl>
                                <Input placeholder="user@example.com" {...field} autoComplete="email" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* Error Feedback */}
                <SubmissionFeedback className="mt-1">{error?.message}</SubmissionFeedback>

                {/* Submit Button */}
                <Button type="submit" className="w-full mt-2" disabled={isPending}>
                    {isPending ? t('sending') : t('next')}
                </Button>

                {/* Footer Link */}
                <p className="text-sm text-center text-muted-foreground">
                    {t('noAccount')}{' '}
                    <Link href="/register" className="font-medium text-primary hover:underline">
                        {t('createAccount')}
                    </Link>
                </p>
            </form>
        </Form>
    )
}