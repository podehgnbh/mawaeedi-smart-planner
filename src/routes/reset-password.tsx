import { createFileRoute } from '@tanstack/react-router';
import { ResetPasswordPage } from '@/features/mawaeedi/auth';
export const Route = createFileRoute('/reset-password')({
 head: () => ({ meta: [{ title: 'استعادة كلمة المرور | مواعيدي – Mawaeedi' }, { name: 'description', content: 'استعد الوصول إلى حساب مواعيدي بكلمة مرور جديدة.' }, { property: 'og:title', content: 'استعادة كلمة المرور | مواعيدي – Mawaeedi' }, { property: 'og:description', content: 'استعد الوصول إلى حساب مواعيدي بكلمة مرور جديدة.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
 component: ResetPasswordPage,
});
