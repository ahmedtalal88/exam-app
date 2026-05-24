
import { Toaster } from "@/components/ui/sonner";
import NextAuthProvider from "./components/next.auth.provider"
import ReactQueryProvider from "./components/react-query.provider"
import { NextIntlClientProvider } from "next-intl"

export default function Providers({
    children,
    messages,
    locale,
}: {
    children: React.ReactNode
    messages: Record<string, unknown>
    locale: string
}) {
    return (
        <NextIntlClientProvider messages={messages} locale={locale}>
            <ReactQueryProvider>
                <NextAuthProvider>
                    <Toaster />
                    {children}
                </NextAuthProvider>
            </ReactQueryProvider>
        </NextIntlClientProvider>
    );
}