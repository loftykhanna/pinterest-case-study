import { redirect } from 'next/navigation';
import { LoginPage } from '@/page-components/login-page/ui';
import { getSessionUser } from '@/infrastructure/session/cookie';

function getPostLoginUrl() {
  return (
    process.env.POST_LOGIN_URL ??
    process.env.NEXT_PUBLIC_POST_LOGIN_URL ??
    'http://localhost:5173'
  );
}

export default async function Page() {
  const user = await getSessionUser();

  if (user) {
    redirect(`${getPostLoginUrl()}/search`);
  }

  return <LoginPage />;
}
