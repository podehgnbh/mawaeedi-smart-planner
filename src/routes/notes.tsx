import { createFileRoute } from '@tanstack/react-router';
import { NotesPage } from '@/features/mawaeedi/views';
export const Route = createFileRoute('/notes')({
 head: () => ({ meta: [{ title: 'الملاحظات | مواعيدي – Mawaeedi' }, { name: 'description', content: 'دوّن أفكارك ومهامك واربطها بمواعيدك.' }, { property: 'og:title', content: 'الملاحظات | مواعيدي – Mawaeedi' }, { property: 'og:description', content: 'دوّن أفكارك ومهامك واربطها بمواعيدك.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
 component: NotesPage,
});
