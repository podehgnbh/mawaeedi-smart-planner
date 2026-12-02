import { createFileRoute } from '@tanstack/react-router';
import { AppointmentsPage } from '@/features/mawaeedi/views';
export const Route = createFileRoute('/appointments')({
 head: () => ({ meta: [{ title: 'مواعيدي | مواعيدي – Mawaeedi' }, { name: 'description', content: 'إضافة مواعيدك وتعديلها وتكرارها والبحث فيها.' }, { property: 'og:title', content: 'مواعيدي | مواعيدي – Mawaeedi' }, { property: 'og:description', content: 'إضافة مواعيدك وتعديلها وتكرارها والبحث فيها.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
 component: AppointmentsPage,
});
