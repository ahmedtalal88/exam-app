'use client'
import { useState, useEffect } from 'react'
import { X, ChevronRight } from 'lucide-react'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { useRequestEmailChange, useConfirmEmailChange } from '../_hooks/use-change-email'

type Step = 'email' | 'otp'

type Props = {
    onClose: () => void
    onSuccess: (newEmail: string) => void
}

export default function ChangeEmailModal({ onClose, onSuccess }: Props) {
    const [step, setStep] = useState<Step>('email')
    const [newEmail, setNewEmail] = useState('')
    const [otp, setOtp] = useState('')


    const [timeLeft, setTimeLeft] = useState(60)

    const { mutate: requestChange, isPending: isRequesting } = useRequestEmailChange()
    const { mutate: confirmChange, isPending: isConfirming } = useConfirmEmailChange()


    useEffect(() => {
        if (step !== 'otp' || timeLeft <= 0) return

        const timerId = setInterval(() => {
            setTimeLeft((prev) => prev - 1)
        }, 1000)

        return () => clearInterval(timerId)
    }, [step, timeLeft])

    const handleNext = () => {
        requestChange(newEmail, {
            onSuccess: () => {
                setStep('otp')
                setTimeLeft(60)
            },
        })
    }

    const handleResend = () => {
        requestChange(newEmail, {
            onSuccess: () => {
                setTimeLeft(60)
                setOtp('')
            },
        })
    }

    const handleConfirm = () => {
        confirmChange(otp, {
            onSuccess: () => {
                onSuccess(newEmail)
                onClose()
            },
        })
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="relative w-full max-w-lg mx-4 bg-white">

                {/* Close Button */}
                <button onClick={onClose} className="absolute z-10 text-gray-400 top-2 right-2 hover:text-gray-600">
                    <X className="size-5" />
                </button>

                {/* Top stepper */}
                <div className="flex items-center px-6 pt-8 pb-4">
                    <div className="rotate-45 bg-blue-600 size-3 shrink-0" />

                    <div
                        className={`flex-1 mx-3 ${step === 'email'
                            ? 'border-t border-dashed border-blue-400'
                            : 'h-[2px] bg-blue-300'
                            }`}
                    />

                    <div
                        className={`size-3 rotate-45 shrink-0 transition-colors ${step === 'email'
                            ? 'border-2 border-blue-600 bg-white'
                            : 'bg-blue-600'
                            }`}
                    />
                </div>

                <div className="flex flex-col gap-6 px-6 pb-6 mt-2">
                    <h2 className="text-2xl font-bold text-gray-900 font-inter">Change Email</h2>

                    {step === 'email' ? (
                        <>
                            <p className="text-lg font-bold text-blue-600 font-inter">Enter your new email</p>
                            <div className="flex flex-col gap-1">
                                <label className="font-mono text-sm text-gray-600">Email</label>
                                <input
                                    type="email"
                                    value={newEmail}
                                    onChange={(e) => setNewEmail(e.target.value)}
                                    placeholder="user@example.com"
                                    className="px-3 py-3 font-mono text-sm border border-gray-200 outline-none focus:border-blue-400"
                                />
                            </div>
                            <button
                                onClick={handleNext}
                                disabled={!newEmail || isRequesting}
                                className="flex items-center justify-center w-full gap-2 py-2 mt-2 font-mono text-white transition-colors bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isRequesting ? 'Sending...' : 'Next'} <ChevronRight className="size-4" />
                            </button>
                        </>
                    ) : (
                        <>
                            <p className="text-lg font-bold text-blue-600 font-inter">Verify OTP</p>
                            <p className="font-mono text-sm text-gray-500 ">
                                Please enter the 6-digits code we have sent to:{' '}
                                <span className="font-medium text-gray-800">{newEmail}</span>{' '}
                                <button
                                    type="button"
                                    onClick={() => setStep('email')}
                                    className="ml-1 text-xs font-medium text-blue-600 hover:underline"
                                >
                                    Edit
                                </button>
                            </p>

                            <div className="flex justify-center my-2">
                                <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                                    <InputOTPGroup>
                                        <InputOTPSlot index={0} />
                                        <InputOTPSlot index={1} />
                                        <InputOTPSlot index={2} />
                                        <InputOTPSlot index={3} />
                                        <InputOTPSlot index={4} />
                                        <InputOTPSlot index={5} />
                                    </InputOTPGroup>
                                </InputOTP>
                            </div>

                            <div className="font-mono text-sm text-center text-gray-400">
                                {timeLeft > 0 ? (
                                    <p>
                                        You can request another code in: <span className="font-medium text-gray-600">{timeLeft}s</span>
                                    </p>
                                ) : (
                                    <button
                                        onClick={handleResend}
                                        disabled={isRequesting}
                                        className="font-medium text-blue-600 hover:underline disabled:opacity-50"
                                    >
                                        {isRequesting ? 'Sending...' : 'Resend Code'}
                                    </button>
                                )}
                            </div>

                            <button
                                onClick={handleConfirm}
                                disabled={otp.length < 6 || isConfirming}
                                className="flex items-center justify-center w-full py-2 mt-2 font-mono text-white transition-colors bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isConfirming ? 'Verifying...' : 'Verify Code'}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}