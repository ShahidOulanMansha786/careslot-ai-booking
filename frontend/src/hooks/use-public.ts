'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { NextFreeSlots, PublicClinic } from '@careslot/shared';
import { api } from '@/lib/api';

export function usePublicClinic() {
  return useQuery({
    queryKey: ['public', 'clinic'],
    queryFn: () => api<PublicClinic>('/public/clinic'),
    staleTime: 10 * 60 * 1000,
  });
}

export function useNextSlots(serviceId?: string) {
  return useQuery({
    queryKey: ['public', 'next-slots', serviceId],
    queryFn: () =>
      api<NextFreeSlots>(`/public/next-slots${serviceId ? `?serviceId=${serviceId}` : ''}`),
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
  });
}
