import { createFileRoute } from '@tanstack/react-router';
import { ArchivePage } from '@/features/mawaeedi/views';
export const Route = createFileRoute('/archive')({
 head: () => ({ meta: [{ title: 'الأرشيف | مواعيدي – Mawaeedi' }, { name: 'description', content: 'سجل المواعيد السابقة والمكتملة والملغاة والمتجاهلة.' }, { property: 'og:title', content: 'الأرشيف | مواعيدي – Mawaeedi' }, { property: 'og:description', content: 'سجل المواعيد السابقة والمكتملة والملغاة والمتجاهلة.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
 component: ArchivePage,
});
