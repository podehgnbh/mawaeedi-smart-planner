import { createFileRoute } from '@tanstack/react-router';
import { SettingsPage } from '@/features/mawaeedi/settings';
export const Route = createFileRoute('/settings')({
 head: () => ({ meta: [{ title: 'الإعدادات | مواعيدي – Mawaeedi' }, { name: 'description', content: 'تحكم في التذكيرات والمظهر واللغة ونسخ بياناتك احتياطياً.' }, { property: 'og:title', content: 'الإعدادات | مواعيدي – Mawaeedi' }, { property: 'og:description', content: 'تحكم في التذكيرات والمظهر واللغة ونسخ بياناتك احتياطياً.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
 component: SettingsPage,
});
