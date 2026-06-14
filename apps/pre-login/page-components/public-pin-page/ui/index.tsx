import type { Pin } from '@pins/types';
import { PinDetailPublic } from '@/features/pin-detail/ui/PinDetailPublic';

type PublicPinPageProps = {
  pin: Pin;
};

function getPostLoginUrl() {
  return (
    process.env.POST_LOGIN_URL ??
    process.env.NEXT_PUBLIC_POST_LOGIN_URL ??
    'http://localhost:5173'
  );
}

export function PublicPinPage({ pin }: PublicPinPageProps) {
  return <PinDetailPublic pin={pin} postLoginUrl={getPostLoginUrl()} />;
}
