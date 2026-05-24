import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';
import { hasLocale } from 'next-intl';

export default getRequestConfig(async ({ requestLocale }) => {
    // Resolve requested locale, fallback to default if not supported
    const requestedLocale = await requestLocale;
    const locale = hasLocale(routing.locales, requestedLocale)
        ? requestedLocale
        : routing.defaultLocale;

    return {
        locale,
        // Load messages for resolved locale
        messages: (await import(`./messages/${locale}.json`)).default,
    };
});