export async function loginUser(email: string, password: string) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    credentials: 'include',
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error ?? 'Login failed');
  }

  return res.json();
}

export function getPostLoginUrl(): string {
  return process.env.NEXT_PUBLIC_POST_LOGIN_URL ?? 'http://localhost:5173';
}
