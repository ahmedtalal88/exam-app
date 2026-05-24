'use client'

import { useLocale } from 'next-intl'
// تأكد من استيراد useRouter و usePathname من ملف navigation أو routing الخاص بـ next-intl في مشروعك
import { useRouter, usePathname } from '@/i18n/navigation'
import { Button } from '@/components/ui/button' // استخدام زر الواجهة الخاص بك

export default function LanguageSwitcher() {
    const locale = useLocale()
    const router = useRouter()
    const pathname = usePathname()

    const switchLanguage = () => {
        // إذا كانت اللغة الحالية عربي، حولها لإنجليزي والعكس
        const nextLocale = locale === 'ar' ? 'en' : 'ar'

        // الانتقال لنفس المسار الحالي ولكن باللغة الجديدة
        router.replace(pathname, { locale: nextLocale })
    }

    return (
        <Button
            variant={'default'}
            onClick={switchLanguage}
            className="absolute top-4 left-4 z-50" // تعديل الأبعاد لتناسب تصميمك
        >
            {locale === 'ar' ? 'English' : 'العربية'}
        </Button>
    )
}