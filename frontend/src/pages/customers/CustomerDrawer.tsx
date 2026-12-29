import { useEffect } from 'react';
import { Button, Drawer, Form, Input, Radio, Space, Switch, message } from 'antd';
import {
  useCreateCustomer,
  useUpdateCustomer,
  type CreateCustomerPayload,
  type Customer,
  type UpdateCustomerPayload,
} from '@/api/customers';
import { getErrorMessage } from '@/api/client';
import { useAuth } from '@/auth/useAuth';
import { MoneyInput, PhoneInput } from '@/components';
import { normalizePhone } from '@/lib/format';
import {
  buildCustomerPayload,
  canManageDebtLimit,
  debtLimitToMode,
  modeToDebtLimit,
  type DebtLimitMode,
} from './debtLimit';

interface CustomerFormValues {
  fullName: string;
  phone: string;
  note?: string;
  isActive: boolean;
  debtLimitMode: DebtLimitMode;
  debtLimitAmount?: number;
}

export interface CustomerDrawerProps {
  open: boolean;
  customer: Customer | null;
  onClose: () => void;
}

export default function CustomerDrawer({ open, customer, onClose }: CustomerDrawerProps) {
  const [form] = Form.useForm<CustomerFormValues>();
  const { user } = useAuth();
  const canEditLimit = canManageDebtLimit(user?.role);
  const isEdit = Boolean(customer);
  const mode = Form.useWatch('debtLimitMode', form) ?? 'unlimited';

  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();
  const saving = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!open) return;
    if (customer) {
      const parsed = debtLimitToMode(customer.debtLimit);
      form.setFieldsValue({
        fullName: customer.fullName,
        phone: customer.phone,
        note: customer.note ?? '',
        isActive: customer.isActive,
        debtLimitMode: parsed.mode,
        debtLimitAmount: parsed.amount,
      });
    } else {
      form.setFieldsValue({
        fullName: '',
        phone: '',
        note: '',
        isActive: true,
        debtLimitMode: 'unlimited',
        debtLimitAmount: undefined,
      });
    }
  }, [open, customer, form]);

  const handleFinish = async (values: CustomerFormValues) => {
    const normalized = normalizePhone(values.phone);
    if (!normalized) {
      form.setFields([{ name: 'phone', errors: ["Telefon raqami noto'g'ri"] }]);
      return;
    }

    const debtLimit = modeToDebtLimit(values.debtLimitMode, values.debtLimitAmount);

    try {
      if (customer) {
        const payload = buildCustomerPayload<UpdateCustomerPayload>(
          user?.role,
          {
            fullName: values.fullName.trim(),
            phone: normalized,
            note: values.note?.trim() || null,
            isActive: values.isActive,
          },
          debtLimit,
        );
        await updateMutation.mutateAsync({ id: customer.id, payload });
        void message.success('Mijoz yangilandi');
      } else {
        const payload = buildCustomerPayload<CreateCustomerPayload>(
          user?.role,
          {
            fullName: values.fullName.trim(),
            phone: normalized,
            note: values.note?.trim() || undefined,
          },
          debtLimit,
        );
        await createMutation.mutateAsync(payload);
        void message.success("Mijoz qo'shildi");
      }
      onClose();
    } catch (err) {
      void message.error(getErrorMessage(err));
    }
  };

  return (
    <Drawer
      title={isEdit ? 'Mijozni tahrirlash' : "Yangi mijoz qo'shish"}
      open={open}
      onClose={onClose}
      destroyOnHidden
      width={420}
      extra={
        <Space>
          <Button onClick={onClose}>Bekor qilish</Button>
          <Button type="primary" loading={saving} onClick={() => form.submit()}>
            Saqlash
          </Button>
        </Space>
      }
    >
      <Form<CustomerFormValues>
        form={form}
        layout="vertical"
        onFinish={(values) => void handleFinish(values)}
      >
        <Form.Item
          name="fullName"
          label="Ism-familiya"
          rules={[{ required: true, whitespace: true, message: 'Mijoz ismini kiriting' }]}
        >
          <Input placeholder="Masalan, Valiyev Sardor" maxLength={120} />
        </Form.Item>

        <Form.Item
          name="phone"
          label="Telefon raqami"
          rules={[
            { required: true, message: 'Telefon raqamini kiriting' },
            {
              validator: async (_rule, value: string | undefined) => {
                if (!value || normalizePhone(value)) return;
                throw new Error("Telefon raqami +998 XX XXX XX XX ko'rinishida bo'lsin");
              },
            },
          ]}
        >
          <PhoneInput />
        </Form.Item>

        {canEditLimit && (
          <>
            <Form.Item name="debtLimitMode" label="Qarz limiti">
              <Radio.Group>
                <Space direction="vertical">
                  <Radio value="unlimited">Limitsiz</Radio>
                  <Radio value="none">Qarzga bermaslik</Radio>
                  <Radio value="custom">Cheklangan summa</Radio>
                </Space>
              </Radio.Group>
            </Form.Item>

            {mode === 'custom' && (
              <Form.Item
                name="debtLimitAmount"
                label="Maksimal qarz summasi"
                rules={[{ required: true, message: 'Limit summasini kiriting' }]}
              >
                <MoneyInput min={1} placeholder="500 000" />
              </Form.Item>
            )}
          </>
        )}

        <Form.Item name="note" label="Izoh">
          <Input.TextArea rows={3} maxLength={300} placeholder="Ixtiyoriy izoh" />
        </Form.Item>

        {isEdit && (
          <Form.Item name="isActive" label="Faol" valuePropName="checked">
            <Switch checkedChildren="Faol" unCheckedChildren="Nofaol" />
          </Form.Item>
        )}
      </Form>
    </Drawer>
  );
}
