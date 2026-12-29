import React from 'react';
import { Select } from 'antd';

export interface BranchOption {
  id: number;
  name: string;
}

export const ALL_BRANCHES_VALUE = 0;

export interface BranchSelectProps {
  branches: BranchOption[];
  value?: number;
  onChange?: (branchId: number | undefined) => void;
  /** `true` bo'lsa ro'yxat boshida "Hamma filiallar" varianti chiqadi (OWNER/MANAGER uchun). */
  includeAll?: boolean;
  loading?: boolean;
  disabled?: boolean;
  status?: 'error' | 'warning';
  placeholder?: string;
  style?: React.CSSProperties;
}

/** Filial tanlash Select (T-22). */
export const BranchSelect: React.FC<BranchSelectProps> = ({
  branches,
  value,
  onChange,
  includeAll = false,
  loading = false,
  disabled = false,
  status,
  placeholder = 'Filialni tanlang',
  style,
}) => {
  const options = [
    ...(includeAll ? [{ value: ALL_BRANCHES_VALUE, label: 'Hamma filiallar' }] : []),
    ...branches.map((b) => ({ value: b.id, label: b.name })),
  ];

  return (
    <Select<number>
      value={value}
      loading={loading}
      disabled={disabled}
      status={status}
      placeholder={placeholder}
      notFoundContent="Filial topilmadi"
      style={{ width: '100%', ...style }}
      options={options}
      onChange={(next) => {
        onChange?.(next === ALL_BRANCHES_VALUE ? undefined : next);
      }}
    />
  );
};
