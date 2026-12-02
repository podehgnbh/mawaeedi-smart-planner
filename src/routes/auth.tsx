import { createFileRoute } from '@tanstack/react-router';
import { AuthPage } from '@/features/mawaeedi/auth';
export const Route = createFileRoute('/auth')({
 head: () => ({ meta: [{ title: 'تسجيل الدخول | مواعيدي – Mawaeedi' }, { name: 'description', content: 'حسابك الشخصي لمزامنة مواعيدك وملاحظاتك بأمان.' }, { property: 'og:title', content: 'تسجيل الدخول | مواعيدي – Mawaeedi' }, { property: 'og:description', content: 'حسابك الشخصي لمزامنة مواعيدك وملاحظاتك بأمان.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
 component: AuthPage,
});
