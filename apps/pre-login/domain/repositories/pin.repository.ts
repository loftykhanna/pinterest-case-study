import type { CreatePinInput, Pin, SearchResponse } from '@pins/types';

export interface PinRepository {
  findById(id: string): Pin | null;
  findAllUserPins(): Pin[];
  searchLocal(query: string, limit: number): Pin[];
  findAll(cursor: string | null, limit: number): SearchResponse;
  search(query: string, cursor: string | null, limit: number): SearchResponse;
  getSuggestions(query: string, limit: number): string[];
  create(input: CreatePinInput, userId: string): Pin;
  insertMany(pins: Omit<Pin, 'createdAt'>[]): void;
  clearAll(): void;
}
