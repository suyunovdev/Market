import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './client';

export type PaymentMethod = 'CASH' | 'CARD' | 'TRANSFER';

export interface CustomerDetail {
  id: number;
  fullName: string;
  phone: string;
  note: string | null;
  debtLimit: number | null;
  debt: number;
  isActive: boolean;
  createdAt: string;
}

export interface SupplierDetail {
  id: number;
  name: string;
  phone: string | null;
  note: string | null;
  isActive: boolean;
  debt: number;
}

export interface LedgerEntry {
  date: string;
  type: 'SALE' | 'RETURN' | 'PAYMENT' | 'RECEIPT';
  refId: number;
  refNumber: number | null;
  amount: number;
  balanceAfter: number;
  note: string | null;
}

export interface CustomerSaleShort {
  id: number;
  number: number;
  source: 'POS' | 'ONLINE';
  itemsCount: number;
  total: number;
  returnedAmount: number;
  createdAt: string;
}

export interface CustomerSalesResponse {
  items: CustomerSaleShort[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CustomerPaymentResult {
  id: number;
  customerId: number;
  amount: number;
  method: PaymentMethod;
  note: string | null;
  createdAt: string;
  debtAfter: number;
}

export interface SupplierPaymentResult {
  id: number;
  supplierId: number;
  amount: number;
  method: PaymentMethod;
  shiftId: number | null;
  note: string | null;
  createdAt: string;
}

export interface LedgerParams {
  from?: string;
  to?: string;
}

export interface CreateCustomerPaymentInput {
  customerId: number;
  idempotencyKey: string;
  branchId: number;
  amount: number;
  method: PaymentMethod;
  note?: string;
}

export interface CreateSupplierPaymentInput {
  supplierId: number;
  idempotencyKey: string;
  branchId: number;
  amount: number;
  method: PaymentMethod;
  fromShift?: boolean;
  note?: string;
}

export function useCustomerDetail(id: number) {
  return useQuery({
    queryKey: ['customer', id],
    queryFn: async () => (await api.get<CustomerDetail>(`/customers/${id}`)).data,
    enabled: Number.isInteger(id) && id > 0,
  });
}

export function useCustomerLedger(id: number, params: LedgerParams) {
  return useQuery({
    queryKey: ['customer-ledger', id, params],
    queryFn: async () =>
      (await api.get<LedgerEntry[]>(`/customers/${id}/ledger`, { params })).data,
    enabled: Number.isInteger(id) && id > 0,
  });
}

export function useCustomerSales(customerId: number, page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['sales', { customerId, page, pageSize }],
    queryFn: async () =>
      (
        await api.get<CustomerSalesResponse>('/sales', {
          params: { customerId, page, pageSize },
        })
      ).data,
    enabled: Number.isInteger(customerId) && customerId > 0,
  });
}

export function useCreateCustomerPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateCustomerPaymentInput) => {
      const { customerId, idempotencyKey, ...body } = input;
      return (
        await api.post<CustomerPaymentResult>(`/customers/${customerId}/payments`, body, {
          headers: { 'Idempotency-Key': idempotencyKey },
        })
      ).data;
    },
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: ['customer', vars.customerId] });
      void qc.invalidateQueries({ queryKey: ['customer-ledger', vars.customerId] });
      void qc.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}

export function useSupplierDetail(id: number) {
  return useQuery({
    queryKey: ['supplier', id],
    queryFn: async () => (await api.get<SupplierDetail>(`/suppliers/${id}`)).data,
    enabled: Number.isInteger(id) && id > 0,
  });
}

export function useSupplierLedger(id: number, params: LedgerParams) {
  return useQuery({
    queryKey: ['supplier-ledger', id, params],
    queryFn: async () =>
      (await api.get<LedgerEntry[]>(`/suppliers/${id}/ledger`, { params })).data,
    enabled: Number.isInteger(id) && id > 0,
  });
}

export function useCreateSupplierPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateSupplierPaymentInput) => {
      const { supplierId, idempotencyKey, ...body } = input;
      return (
        await api.post<SupplierPaymentResult>(`/suppliers/${supplierId}/payments`, body, {
          headers: { 'Idempotency-Key': idempotencyKey },
        })
      ).data;
    },
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: ['supplier', vars.supplierId] });
      void qc.invalidateQueries({ queryKey: ['supplier-ledger', vars.supplierId] });
      void qc.invalidateQueries({ queryKey: ['suppliers'] });
    },
  });
}
