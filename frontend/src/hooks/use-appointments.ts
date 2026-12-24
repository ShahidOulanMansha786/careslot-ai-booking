'use client';

import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type {
  Appointment,
  AppointmentPage,
  AppointmentScope,
  Availability,
  ClinicInfo,
  CreateAppointmentInput,
} from '@careslot/shared';
import { api } from '@/lib/api';

export const appointmentKeys = {
  all: ['appointments'] as const,
  list: (scope: AppointmentScope, limit: number) => ['appointments', 'list', scope, limit] as const,
};

export function useClinic() {
  return useQuery({
    queryKey: ['clinic'],
    queryFn: () => api<ClinicInfo>('/clinic'),
    staleTime: 30 * 60 * 1000,
  });
}

export function useAvailability(params: { serviceId?: string; date?: string; excludeId?: string }) {
  const { serviceId, date, excludeId } = params;
  return useQuery({
    queryKey: ['availability', serviceId, date, excludeId],
    queryFn: () => {
      const query = new URLSearchParams({ serviceId: serviceId!, date: date! });
      if (excludeId) query.set('excludeId', excludeId);
      return api<Availability>(`/availability?${query}`);
    },
    enabled: Boolean(serviceId && date),
    placeholderData: keepPreviousData,
    staleTime: 15 * 1000,
  });
}

export function useAppointments(scope: AppointmentScope, limit = 10) {
  return useInfiniteQuery({
    queryKey: appointmentKeys.list(scope, limit),
    queryFn: ({ pageParam }) => {
      const query = new URLSearchParams({ scope, limit: String(limit) });
      if (pageParam) query.set('cursor', pageParam);
      return api<AppointmentPage>(`/appointments?${query}`);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
}

function useInvalidateBookings() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: appointmentKeys.all }),
      qc.invalidateQueries({ queryKey: ['availability'] }),
    ]);
}

export function useCreateAppointment() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (input: CreateAppointmentInput) =>
      api<Appointment>('/appointments', { method: 'POST', json: input }),
    onSettled: invalidate,
  });
}

export function useRescheduleAppointment() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: ({ id, startsAt }: { id: string; startsAt: string }) =>
      api<Appointment>(`/appointments/${id}`, { method: 'PATCH', json: { startsAt } }),
    onSettled: invalidate,
  });
}

export function useCancelAppointment() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (id: string) => api<Appointment>(`/appointments/${id}/cancel`, { method: 'POST' }),
    onSettled: invalidate,
  });
}
