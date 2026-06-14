import type { Pin } from '@pins/types';
import { pinRepository } from '../db/pin.repository.impl';

export function isUserCreatedPinId(id: string): boolean {
  return !id.startsWith('unsplash-');
}

export function getUserPinById(id: string): Pin | null {
  if (!isUserCreatedPinId(id)) {
    return null;
  }

  return pinRepository.findById(id);
}

export function getPublicPinPath(id: string): string {
  return `/public/pin/${id}`;
}
