import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '../../i18n/routing';
import { Geist_Mono, Inter, Noto_Kufi_Arabic } from "next/font/google";
import Providers from "@/components/providers/global";
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';

type LayoutProps = {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
};

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
    weight: ["400", "500"],
});

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
    weight: ["400", "500", "600", "700"],
});

const notoKufiArabic = Noto_Kufi_Arabic({
    subsets: ["arabic"],
    variable: "--font-notokufi-arabic",
    weight: ["400", "500", "600", "700"],
});

export async function generateMetadata({
    params,
}: Pick<LayoutProps, 'params'>) {

    const { locale } = await params;

    const t = await getTranslations({ locale });

    return {
        title: t('title')
    };
}

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
    children,
    params,
}: LayoutProps) {

    const { locale } = await params;

    if (!hasLocale(routing.locales, locale)) {
        notFound();
    }

    setRequestLocale(locale);

    const messages = await getMessages();

    return (
        <div
            lang={locale}
            dir={locale === "ar" ? "rtl" : "ltr"}
            className={`${inter.variable} ${geistMono.variable} ${notoKufiArabic.variable} h-full antialiased`}
        >
            <Providers messages={messages} locale={locale}>{children}</Providers>
        </div>
    );
}