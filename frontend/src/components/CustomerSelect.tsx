import React, { useMemo, useState } from 'react';
import { Button, Divider, Form, Input, Modal, Select, Typography } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { formatMoney, formatPhone, normalizePhone } from '../lib/format';
import { PhoneInput } from './PhoneInput';

export interface CustomerOption {
  id: number;
  fullName: string;
  phone: string;
  debt: number;
  debtLimit?: number | null;
}

export interface CustomerSelectProps {
  customers: CustomerOption[];
  value?: number;
  onChange?: (customerId: number | undefined, customer?: CustomerOption) => void;
  /** Berilsa, ro'yxat ostida "Yangi mijoz" tugmasi chiqadi va shu joyda yaratish mumkin. */
  onCreateCustomer?: (input: { fullName: string; phone: string }) => Promise<CustomerOption>;
  loading?: boolean;
  disabled?: boolean;
  status?: 'error' | 'warning';
  placeholder?: string;
  allowClear?: boolean;
  style?: React.CSSProperties;
}

/** Mijoz tanlash Select (T-22): ism yoki telefon bo'yicha qidirish, qarz va "Yangi mijoz". */
export const CustomerSelect: React.FC<CustomerSelectProps> = ({
  customers,
  value,
  onChange,
  onCreateCustomer,
  loading = false,
  disabled = false,
  status,
  placeholder = 'Mijoz ismi yoki telefoni',
  allowClear = true,
  style,
}) => {
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form] = Form.useForm<{ fullName: string; phone: string }>();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    const digits = q.replace(/\D/g, '');
    return customers.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        (digits.length > 0 && c.phone.replace(/\D/g, '').includes(digits)),
    );
  }, [customers, query]);

  const handleCreate = async (values: { fullName: string; phone: string }) => {
    if (!onCreateCustomer) return;
    const phone = normalizePhone(values.phone);
    if (!phone) return;
    setCreating(true);
    try {
      const created = await onCreateCustomer({ fullName: values.fullName.trim(), phone });
      onChange?.(created.id, created);
      setCreateOpen(false);
      form.resetFields();
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <Select<number>
        showSearch={{ filterOption: false, onSearch: setQuery, searchValue: query }}
        value={value}
        loading={loading}
        disabled={disabled}
        status={status}
        allowClear={allowClear}
        placeholder={placeholder}
        notFoundContent="Mijoz topilmadi"
        style={{ width: '100%', ...style }}
        onChange={(nextId) => {
          const found = customers.find((c) => c.id === nextId);
          onChange?.(nextId, found);
        }}
        options={filtered.map((c) => ({
          value: c.id,
          label: `${c.fullName} (${formatPhone(c.phone)})`,
          data: c,
        }))}
        optionRender={(option) => {
          const c = (option.data as { data: CustomerOption }).data;
          return (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ minWidth: 0 }}>
                <Typography.Text strong>{c.fullName}</Typography.Text>
                <div>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {formatPhone(c.phone)}
                  </Typography.Text>
                </div>
              </div>
              {c.debt > 0 && (
                <Typography.Text type="danger" style={{ whiteSpace: 'nowrap', fontSize: 12 }}>
                  Qarz: {formatMoney(c.debt)}
                </Typography.Text>
              )}
            </div>
          );
        }}
        popupRender={(menu) => (
          <>
            {menu}
            {onCreateCustomer && (
              <>
                <Divider style={{ margin: '6px 0' }} />
                <div style={{ padding: '0 8px 6px' }}>
                  <Button
                    type="link"
                    icon={<PlusOutlined />}
                    block
                    onClick={() => setCreateOpen(true)}
                    style={{ textAlign: 'left', paddingInline: 4 }}
                  >
                    Yangi mijoz
                  </Button>
                </div>
              </>
            )}
          </>
        )}
      />

      {onCreateCustomer && (
        <Modal
          open={createOpen}
          title="Yangi mijoz"
          okText="Qo'shish"
          cancelText="Bekor qilish"
          confirmLoading={creating}
          onCancel={() => setCreateOpen(false)}
          onOk={() => form.submit()}
          destroyOnHidden
        >
          <Form form={form} layout="vertical" onFinish={(v) => void handleCreate(v)}>
            <Form.Item
              name="fullName"
              label="Ismi"
              rules={[{ required: true, message: 'Ismni kiriting' }]}
            >
              <Input placeholder="Karimov Aziz" />
            </Form.Item>
            <Form.Item
              name="phone"
              label="Telefon raqami"
              rules={[
                { required: true, message: 'Telefon raqamini kiriting' },
                {
                  validator: async (_, val: string | undefined) => {
                    if (!val || !normalizePhone(val)) {
                      throw new Error("Telefon raqami noto'g'ri");
                    }
                  },
                },
              ]}
            >
              <PhoneInput />
            </Form.Item>
          </Form>
        </Modal>
      )}
    </>
  );
};
