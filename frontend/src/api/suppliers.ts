import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './client';

export interface Supplier {
  id: number;
  name: string;
  phone: string | null;
  note: string | null;
  isActive: boolean;
  debt: number;
}

export interface SuppliersListResponse {
  items: Supplier[];
  total: number;
  page: number;
  pageSize: number;
  totals: {
    debt: number;
  };
}

export interface ListSuppliersParams {
  search?: string;
  hasDebt?: boolean;
  includeInactive?: boolean;
  page?: number;
  pageSize?: number;
}

export interface CreateSupplierPayload {
  name: string;
  phone?: string;
  note?: string;
}

export interface UpdateSupplierPayload {
  name?: string;
  phone?: string | null;
  note?: string | null;
  isActive?: boolean;
}

export async function fetchSuppliers(params: ListSuppliersParams): Promise<SuppliersListResponse> {
  return (await api.get<SuppliersListResponse>('/suppliers', { params })).data;
}

export async function createSupplier(payload: CreateSupplierPayload): Promise<Supplier> {
  return (await api.post<Supplier>('/suppliers', payload)).data;
}

export async function updateSupplier(
  id: number,
  payload: UpdateSupplierPayload,
): Promise<Supplier> {
  return (await api.patch<Supplier>(`/suppliers/${id}`, payload)).data;
}

export function useSuppliers(params: ListSuppliersParams) {
  return useQuery({
    queryKey: ['suppliers', params],
    queryFn: () => fetchSuppliers(params),
  });
}

export function useCreateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createSupplier,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['suppliers'] });
    },
  });
}

export function useUpdateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateSupplierPayload }) =>
      updateSupplier(id, payload),
    onSuccess: (_data, variables) => {
      void qc.invalidateQueries({ queryKey: ['suppliers'] });
      void qc.invalidateQueries({ queryKey: ['supplier', variables.id] });
    },
  });
}
