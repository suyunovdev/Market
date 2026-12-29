import { useState } from 'react';
import { Link } from 'react-router';
import { Alert, Button, Checkbox, Form, Input, Modal, Radio, Space, message } from 'antd';
import { useCreateSupplierPayment, type PaymentMethod } from '@/api/ledgers';
import { useAuth } from '@/auth/useAuth';
import { MoneyInput, MoneyText } from '@/components';
import {
  createIdempotencyKey,
  getPaymentErrorMessage,
  isShiftRequiredError,
} from '@/pages/customers/paymentHelpers';

interface SupplierPaymentFormValues {
  amount: number;
  method: PaymentMethod;
  fromShift?: boolean;
  note?: string;
}

export interface SupplierPaymentModalProps {
  open: boolean;
  supplierId: number;
  currentDebt: number;
  onClose: () => void;
}

export default function SupplierPaymentModal({
  open,
  supplierId,
  currentDebt,
  onClose,
}: SupplierPaymentModalProps) {
  const [form] = Form.useForm<SupplierPaymentFormValues>();
  const { user } = useAuth();
  const mutation = useCreateSupplierPayment();
  const method = Form.useWatch('method', form) ?? 'CASH';

  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => createIdempotencyKey());
  const [prevOpen, setPrevOpen] = useState(open);
  const [shiftError, setShiftError] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setIdempotencyKey(createIdempotencyKey());
      setShiftError(false);
      setErrorText(null);
      form.resetFields();
    }
  }

  const branchId =
    user && 'branchId' in user && typeof user.branchId === 'number' ? user.branchId : 1;

  const handleFinish = async (values: SupplierPaymentFormValues) => {
    setShiftError(false);
    setErrorText(null);
    try {
      await mutation.mutateAsync({
        supplierId,
        idempotencyKey,
        branchId,
        amount: values.amount,
        method: values.method,
        fromShift: values.method === 'CASH' ? Boolean(values.fromShift) : false,
        note: values.note?.trim() || undefined,
      });
      void message.success("Yetkazib beruvchiga to'lov saqlandi");
      onClose();
    } catch (err) {
      setShiftError(isShiftRequiredError(err));
      setErrorText(getPaymentErrorMessage(err));
    }
  };

  return (
    <Modal
      title="Yetkazib beruvchiga to'lov"
      open={open}
      onCancel={onClose}
      destroyOnHidden
      footer={
        <Space>
          <Button onClick={onClose}>Bekor qilish</Button>
          <Button type="primary" loading={mutation.isPending} onClick={() => form.submit()}>
            To&apos;lash
          </Button>
        </Space>
      }
    >
      <Form<SupplierPaymentFormValues>
        form={form}
        layout="vertical"
        initialValues={{ method: 'CASH', fromShift: false }}
        onFinish={(values) => void handleFinish(values)}
      >
        {errorText && (
          <Alert
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
            message={errorText}
            action={
              shiftError ? (
                <Link to="/pos/shift">
                  <Button size="small">Smena ochish</Button>
                </Link>
              ) : undefined
            }
          />
        )}

        <Form.Item
          name="amount"
          label={
            <Space>
              <span>Summa</span>
              <Button
                type="link"
                size="small"
                style={{ padding: 0, height: 'auto' }}
                onClick={() => form.setFieldValue('amount', currentDebt)}
              >
                Hammasi (<MoneyText amount={currentDebt} />)
              </Button>
            </Space>
          }
          rules={[
            { required: true, message: "To'lov summasini kiriting" },
            {
              validator: async (_rule, value: number | undefined) => {
                if (value === undefined) return;
                if (value <= 0) throw new Error("Summa 0 dan katta bo'lishi kerak");
                if (value > currentDebt) throw new Error("Summa qarzimizdan katta bo'lmasligi kerak");
              },
            },
          ]}
        >
          <MoneyInput min={1} max={currentDebt} placeholder="100 000" />
        </Form.Item>

        <Form.Item name="method" label="To'lov usuli" rules={[{ required: true }]}>
          <Radio.Group>
            <Radio.Button value="CASH">Naqd</Radio.Button>
            <Radio.Button value="CARD">Karta</Radio.Button>
            <Radio.Button value="TRANSFER">O&apos;tkazma</Radio.Button>
          </Radio.Group>
        </Form.Item>

        {method === 'CASH' && (
          <Form.Item name="fromShift" valuePropName="checked">
            <Checkbox>Kassadan naqd (ochiq smenaga bog&apos;lanadi)</Checkbox>
          </Form.Item>
        )}

        <Form.Item name="note" label="Izoh">
          <Input.TextArea rows={2} maxLength={300} placeholder="Ixtiyoriy izoh" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
