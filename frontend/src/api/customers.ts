import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './client';

export interface Customer {
  id: number;
  fullName: string;
  phone: string;
  note: string | null;
  debtLimit: number | null;
  debt: number;
  isActive: boolean;
  createdAt: string;
}

export interface CustomersListResponse {
  items: Customer[];
  total: number;
  page: number;
  pageSize: number;
  totals: {
    debt: number;
  };
}

export interface ListCustomersParams {
  search?: string;
  hasDebt?: boolean;
  page?: number;
  pageSize?: number;
}

export interface CreateCustomerPayload {
  fullName: string;
  phone: string;
  note?: string;
  debtLimit?: number | null;
}

export interface UpdateCustomerPayload {
  fullName?: string;
  phone?: string;
  note?: string | null;
  debtLimit?: number | null;
  isActive?: boolean;
}

export async function fetchCustomers(params: ListCustomersParams): Promise<CustomersListResponse> {
  return (await api.get<CustomersListResponse>('/customers', { params })).data;
}

export async function createCustomer(payload: CreateCustomerPayload): Promise<Customer> {
  return (await api.post<Customer>('/customers', payload)).data;
}

export async function updateCustomer(
  id: number,
  payload: UpdateCustomerPayload,
): Promise<Customer> {
  return (await api.patch<Customer>(`/customers/${id}`, payload)).data;
}

export function useCustomers(params: ListCustomersParams) {
  return useQuery({
    queryKey: ['customers', params],
    queryFn: () => fetchCustomers(params),
  });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createCustomer,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}

export function useUpdateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateCustomerPayload }) =>
      updateCustomer(id, payload),
    onSuccess: (_data, variables) => {
      void qc.invalidateQueries({ queryKey: ['customers'] });
      void qc.invalidateQueries({ queryKey: ['customer', variables.id] });
    },
  });
}
