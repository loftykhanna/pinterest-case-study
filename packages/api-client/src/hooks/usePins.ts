import type { CreatePinInput, Pin, UploadResponse } from '@pins/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../fetcher';
import { searchKeys } from './useSearch';

export const pinKeys = {
  detail: (id: string) => ['pins', id] as const,
};

export function usePin(id: string) {
  return useQuery({
    queryKey: pinKeys.detail(id),
    queryFn: () => apiFetch<Pin>(`/api/pins/${id}`),
    enabled: !!id,
  });
}

export function useUploadImage() {
  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return apiFetch<UploadResponse>('/api/upload', {
        method: 'POST',
        body: formData,
      });
    },
  });
}

export function useCreatePin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreatePinInput) =>
      apiFetch<Pin>('/api/pins', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: searchKeys.all });
    },
  });
}
