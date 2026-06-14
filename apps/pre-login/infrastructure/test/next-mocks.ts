import type { User } from '@pins/types';
import { vi } from 'vitest';
import { createSession } from '../session/cookie';

type CookieStore = {
  get: ReturnType<typeof vi.fn>;
  set: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
};

let cookieStore: CookieStore = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
};

export const revalidatePathMock = vi.fn();

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => cookieStore),
}));

vi.mock('next/cache', () => ({
  revalidatePath: (...args: unknown[]) => revalidatePathMock(...args),
}));

export async function mockSessionUser(user: User | null): Promise<void> {
  if (!user) {
    cookieStore.get.mockReturnValue(undefined);
    return;
  }

  const token = await createSession(user);
  cookieStore.get.mockImplementation((name: string) => {
    if (name === 'session') {
      return { value: token };
    }
    return undefined;
  });
}

export function resetNextMocks(): void {
  cookieStore = {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  };
  revalidatePathMock.mockReset();
}
