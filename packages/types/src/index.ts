export type User = {
  id: string;
  email: string;
  name: string;
};

export type Pin = {
  id: string;
  imageUrl: string;
  title: string;
  description: string;
  tags: string;
  width: number;
  height: number;
  userId?: string;
  createdAt: string;
};

export type SearchResponse = {
  pins: Pin[];
  nextCursor: string | null;
};

export type SuggestionsResponse = {
  suggestions: string[];
};

export type AuthResponse = {
  user: User;
};

export type UploadResponse = {
  imageUrl: string;
  width: number;
  height: number;
};

export type CreatePinInput = {
  title: string;
  description: string;
  imageUrl: string;
  width: number;
  height: number;
};

export type ApiError = {
  error: string;
};
