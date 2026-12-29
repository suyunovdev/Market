import React from 'react';
import { Select, Typography } from 'antd';
import { formatMoney, formatPhone } from '../lib/format';

export interface SupplierOption {
  id: number;
  name: string;
  phone: string | null;
  debt?: number;
}

export interface SupplierSelectProps {
  suppliers: SupplierOption[];
  value?: number;
  onChange?: (supplierId: number | undefined, supplier?: SupplierOption) => void;
  loading?: boolean;
  disabled?: boolean;
  status?: 'error' | 'warning';
  placeholder?: string;
  allowClear?: boolean;
  style?: React.CSSProperties;
}

/** Yetkazib beruvchi tanlash Select (T-22). */
export const SupplierSelect: React.FC<SupplierSelectProps> = ({
  suppliers,
  value,
  onChange,
  loading = false,
  disabled = false,
  status,
  placeholder = 'Yetkazib beruvchini tanlang',
  allowClear = true,
  style,
}) => {
  return (
    <Select<number>
      showSearch={{
        optionFilterProp: 'label',
      }}
      value={value}
      loading={loading}
      disabled={disabled}
      status={status}
      allowClear={allowClear}
      placeholder={placeholder}
      notFoundContent="Yetkazib beruvchi topilmadi"
      style={{ width: '100%', ...style }}
      onChange={(nextId) => {
        const found = suppliers.find((s) => s.id === nextId);
        onChange?.(nextId, found);
      }}
      options={suppliers.map((s) => ({
        value: s.id,
        label: s.name,
        data: s,
      }))}
      optionRender={(option) => {
        const s = (option.data as { data: SupplierOption }).data;
        return (
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ minWidth: 0 }}>
              <Typography.Text strong>{s.name}</Typography.Text>
              {s.phone && (
                <div>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {formatPhone(s.phone)}
                  </Typography.Text>
                </div>
              )}
            </div>
            {s.debt !== undefined && s.debt > 0 && (
              <Typography.Text type="secondary" style={{ whiteSpace: 'nowrap', fontSize: 12 }}>
                Qarz: {formatMoney(s.debt)}
              </Typography.Text>
            )}
          </div>
        );
      }}
    />
  );
};
