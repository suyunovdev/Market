import { useEffect } from 'react';
import { Button, Drawer, Form, Input, Space, Switch, message } from 'antd';
import { useCreateSupplier, useUpdateSupplier, type Supplier } from '@/api/suppliers';
import { getErrorMessage } from '@/api/client';
import { PhoneInput } from '@/components';
import { normalizePhone } from '@/lib/format';

interface SupplierFormValues {
  name: string;
  phone?: string;
  note?: string;
  isActive: boolean;
}

export interface SupplierDrawerProps {
  open: boolean;
  supplier: Supplier | null;
  onClose: () => void;
}

export default function SupplierDrawer({ open, supplier, onClose }: SupplierDrawerProps) {
  const [form] = Form.useForm<SupplierFormValues>();
  const isEdit = Boolean(supplier);

  const createMutation = useCreateSupplier();
  const updateMutation = useUpdateSupplier();
  const saving = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!open) return;
    if (supplier) {
      form.setFieldsValue({
        name: supplier.name,
        phone: supplier.phone ?? '',
        note: supplier.note ?? '',
        isActive: supplier.isActive,
      });
    } else {
      form.setFieldsValue({
        name: '',
        phone: '',
        note: '',
        isActive: true,
      });
    }
  }, [open, supplier, form]);

  const handleFinish = async (values: SupplierFormValues) => {
    const rawPhone = values.phone?.trim();
    const phone = rawPhone ? normalizePhone(rawPhone) : null;
    if (rawPhone && !phone) {
      form.setFields([{ name: 'phone', errors: ["Telefon raqami noto'g'ri"] }]);
      return;
    }

    try {
      if (supplier) {
        await updateMutation.mutateAsync({
          id: supplier.id,
          payload: {
            name: values.name.trim(),
            phone,
            note: values.note?.trim() || null,
            isActive: values.isActive,
          },
        });
        void message.success('Yetkazib beruvchi yangilandi');
      } else {
        await createMutation.mutateAsync({
          name: values.name.trim(),
          phone: phone ?? undefined,
          note: values.note?.trim() || undefined,
        });
        void message.success("Yetkazib beruvchi qo'shildi");
      }
      onClose();
    } catch (err) {
      void message.error(getErrorMessage(err));
    }
  };

  return (
    <Drawer
      title={isEdit ? 'Yetkazib beruvchini tahrirlash' : "Yangi yetkazib beruvchi qo'shish"}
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
      <Form<SupplierFormValues>
        form={form}
        layout="vertical"
        onFinish={(values) => void handleFinish(values)}
      >
        <Form.Item
          name="name"
          label="Nomi"
          rules={[{ required: true, whitespace: true, message: 'Nomini kiriting' }]}
        >
          <Input placeholder="Masalan, Coca-Cola Bottlers" maxLength={120} />
        </Form.Item>

        <Form.Item
          name="phone"
          label="Telefon raqami"
          rules={[
            {
              validator: async (_rule, value: string | undefined) => {
                if (!value?.trim() || normalizePhone(value)) return;
                throw new Error("Telefon raqami +998 XX XXX XX XX ko'rinishida bo'lsin");
              },
            },
          ]}
        >
          <PhoneInput />
        </Form.Item>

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
