import type { CreatePinInput, Pin } from '@pins/types';
import { pinRepository } from '../db/pin.repository.impl';

export function createPin(input: CreatePinInput, userId: string): Pin {
  return pinRepository.create(input, userId);
}
