import { createFileRoute } from '@tanstack/react-router';
import { CalendarPage } from '@/features/mawaeedi/views';
export const Route = createFileRoute('/calendar')({
 head: () => ({ meta: [{ title: 'التقويم | مواعيدي – Mawaeedi' }, { name: 'description', content: 'استعرض مواعيدك في التقويم الشهري والأسبوعي واليومي.' }, { property: 'og:title', content: 'التقويم | مواعيدي – Mawaeedi' }, { property: 'og:description', content: 'استعرض مواعيدك في التقويم الشهري والأسبوعي واليومي.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
 component: CalendarPage,
});
