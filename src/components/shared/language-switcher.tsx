'use client'

import { useLocale } from 'next-intl'
import { useRouter, usePathname } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'

export default function LanguageSwitcher() {
    const locale = useLocale()
    const router = useRouter()
    const pathname = usePathname()

    const switchLanguage = () => {
        const nextLocale = locale === 'ar' ? 'en' : 'ar'

        router.replace(pathname, { locale: nextLocale })
    }

    return (
        <Button
            variant={'default'}
            onClick={switchLanguage}
            className="absolute top-4 left-4 z-50"
        >
            {locale === 'ar' ? 'English' : 'العربية'}
        </Button>
    )
}