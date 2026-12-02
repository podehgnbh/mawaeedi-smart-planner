import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/features/mawaeedi/views';
export const Route = createFileRoute('/')({
 head: () => ({ meta: [{ title: 'الرئيسية | مواعيدي – Mawaeedi' }, { name: 'description', content: 'مواعيد اليوم، الموعد القادم وملاحظاتك المهمة.' }, { property: 'og:title', content: 'الرئيسية | مواعيدي – Mawaeedi' }, { property: 'og:description', content: 'مواعيد اليوم، الموعد القادم وملاحظاتك المهمة.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
 component: Dashboard,
});
