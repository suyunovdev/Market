import { useState } from 'react';
import { Link } from 'react-router';
import { Alert, Button, Descriptions, Form, Input, Modal, Radio, Result, Space, message } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';
import {
  useCreateCustomerPayment,
  type CustomerPaymentResult,
  type PaymentMethod,
} from '@/api/ledgers';
import { useAuth } from '@/auth/useAuth';
import { DateText, MoneyInput, MoneyText } from '@/components';
import {
  createIdempotencyKey,
  getPaymentErrorMessage,
  isShiftRequiredError,
} from './paymentHelpers';

interface PaymentFormValues {
  amount: number;
  method: PaymentMethod;
  note?: string;
}

export interface CustomerPaymentModalProps {
  open: boolean;
  customerId: number;
  customerName: string;
  currentDebt: number;
  onClose: () => void;
}

export default function CustomerPaymentModal({
  open,
  customerId,
  customerName,
  currentDebt,
  onClose,
}: CustomerPaymentModalProps) {
  const [form] = Form.useForm<PaymentFormValues>();
  const { user } = useAuth();
  const mutation = useCreateCustomerPayment();

  // Oyna ochilganda bitta kalit yaratiladi; qayta urinishda o'sha kalit ketadi
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => createIdempotencyKey());
  const [prevOpen, setPrevOpen] = useState(open);
  const [shiftError, setShiftError] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<CustomerPaymentResult | null>(null);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setIdempotencyKey(createIdempotencyKey());
      setShiftError(false);
      setErrorText(null);
      setReceipt(null);
      form.resetFields();
    }
  }

  const branchId =
    user && 'branchId' in user && typeof user.branchId === 'number' ? user.branchId : 1;

  const handleFinish = async (values: PaymentFormValues) => {
    setShiftError(false);
    setErrorText(null);

    try {
      const result = await mutation.mutateAsync({
        customerId,
        idempotencyKey,
        branchId,
        amount: values.amount,
        method: values.method,
        note: values.note?.trim() || undefined,
      });
      setReceipt(result);
      void message.success("Qarz to'lovi qabul qilindi");
    } catch (err) {
      setShiftError(isShiftRequiredError(err));
      setErrorText(getPaymentErrorMessage(err));
    }
  };

  return (
    <Modal
      title={receipt ? "To'lov cheki" : "Qarz to'lovi qabul qilish"}
      open={open}
      onCancel={onClose}
      footer={
        receipt ? (
          <Space>
            <Button icon={<PrinterOutlined />} onClick={() => window.print()}>
              Chop etish
            </Button>
            <Button type="primary" onClick={onClose}>
              Yopish
            </Button>
          </Space>
        ) : (
          <Space>
            <Button onClick={onClose}>Bekor qilish</Button>
            <Button type="primary" loading={mutation.isPending} onClick={() => form.submit()}>
              Qabul qilish
            </Button>
          </Space>
        )
      }
      destroyOnHidden
    >
      {receipt ? (
        <Result
          status="success"
          title="To'lov muvaffaqiyatli saqlandi"
          subTitle={customerName}
          style={{ padding: '12px 0' }}
        >
          <Descriptions column={1} size="small" bordered>
            <Descriptions.Item label="Sana">
              <DateText value={receipt.createdAt} withTime />
            </Descriptions.Item>
            <Descriptions.Item label="To'langan summa">
              <MoneyText amount={receipt.amount} bold colorize />
            </Descriptions.Item>
            <Descriptions.Item label="Usul">{receipt.method}</Descriptions.Item>
            <Descriptions.Item label="Qolgan qarz">
              <MoneyText amount={receipt.debtAfter} bold />
            </Descriptions.Item>
            {receipt.note && <Descriptions.Item label="Izoh">{receipt.note}</Descriptions.Item>}
          </Descriptions>
        </Result>
      ) : (
        <Form<PaymentFormValues>
          form={form}
          layout="vertical"
          initialValues={{ method: 'CASH' }}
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
                  if (value > currentDebt) throw new Error("Summa qarzdan katta bo'lmasligi kerak");
                },
              },
            ]}
          >
            <MoneyInput min={1} max={currentDebt} placeholder="50 000" />
          </Form.Item>

          <Form.Item name="method" label="To'lov usuli" rules={[{ required: true }]}>
            <Radio.Group>
              <Radio.Button value="CASH">Naqd</Radio.Button>
              <Radio.Button value="CARD">Karta</Radio.Button>
              <Radio.Button value="TRANSFER">O&apos;tkazma</Radio.Button>
            </Radio.Group>
          </Form.Item>

          <Form.Item name="note" label="Izoh">
            <Input.TextArea rows={2} maxLength={300} placeholder="Ixtiyoriy izoh" />
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
}
