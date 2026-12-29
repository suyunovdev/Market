import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Divider, Modal, Typography } from 'antd';
import { MoneyInput, MoneyText } from '@/components';
import { formatMoney } from '@/lib/format';
import {
  EMPTY_PAYMENTS,
  canConfirmPayment,
  changeAmount,
  createIdempotencyKey,
  mapSaleErrorMessage,
  quickCashAmounts,
  remainingAmount,
  type PaymentKind,
  type PaymentSplit,
} from './payment';

interface PaymentModalProps {
  open: boolean;
  total: number;
  customerName: string | null;
  allowDebt?: boolean;
  submitting?: boolean;
  onCancel: () => void;
  /** `idempotencyKey` bitta oyna sessiyasida o'zgarmaydi — tarmoq xatosida qayta urinishda shu kalit ketadi. */
  onConfirm: (payload: {
    payments: PaymentSplit;
    cashReceived: number | null;
    idempotencyKey: string;
  }) => Promise<void>;
}

const METHODS: { key: PaymentKind; label: string }[] = [
  { key: 'cash', label: 'Naqd' },
  { key: 'card', label: 'Karta' },
  { key: 'transfer', label: "O'tkazma" },
  { key: 'debt', label: 'Qarzga' },
];

/**
 * To'lov oynasi (T-37): aralash to'lov, tez naqd tugmalar, qaytim va `Idempotency-Key`.
 * Oyna har safar ochilganda yangi `key` berilishi uchun tashqaridan `key={payOpen ? ... : 'closed'}` bilan chaqiriladi.
 */
export default function PaymentModal({
  open,
  total,
  customerName,
  allowDebt = true,
  submitting = false,
  onCancel,
  onConfirm,
}: PaymentModalProps) {
  const [idempotencyKey] = useState(createIdempotencyKey);
  const [payments, setPayments] = useState<PaymentSplit>({ ...EMPTY_PAYMENTS, cash: total });
  const [cashReceived, setCashReceived] = useState(total);
  const [errorText, setErrorText] = useState<string | null>(null);

  const hasCustomer = Boolean(customerName);
  const remaining = remainingAmount(total, payments);
  const change = changeAmount(payments.cash, cashReceived);
  const canConfirm = canConfirmPayment({ total, payments, cashReceived, hasCustomer, allowDebt });

  const pickAll = (kind: PaymentKind) => {
    if (kind === 'debt' && (!allowDebt || !hasCustomer)) return;
    setPayments({ ...EMPTY_PAYMENTS, [kind]: total });
    setCashReceived(kind === 'cash' ? total : 0);
    setErrorText(null);
  };

  const setAmount = (kind: PaymentKind, value: number) => {
    const safe = Math.max(0, Math.round(value));
    setPayments((prev) => {
      const next = { ...prev, [kind]: safe };
      if (kind === 'cash') setCashReceived(safe);
      return next;
    });
    setErrorText(null);
  };

  const submit = useCallback(async () => {
    if (!canConfirm || submitting) return;
    setErrorText(null);
    try {
      await onConfirm({
        payments,
        cashReceived: payments.cash > 0 ? cashReceived : null,
        idempotencyKey,
      });
    } catch (err) {
      setErrorText(mapSaleErrorMessage(err));
    }
  }, [canConfirm, submitting, onConfirm, payments, cashReceived, idempotencyKey]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey && canConfirm && !submitting) {
        e.preventDefault();
        void submit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, canConfirm, submitting, submit]);

  return (
    <Modal
      open={open}
      title="To'lov"
      onCancel={onCancel}
      onOk={() => {
        void submit();
      }}
      okText={errorText ? 'Qayta urinish' : 'Tasdiqlash (Enter)'}
      cancelText="Bekor qilish"
      okButtonProps={{ disabled: !canConfirm, loading: submitting }}
      destroyOnHidden
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ textAlign: 'center', paddingBlock: 4 }}>
          <Typography.Text type="secondary">To'lanishi kerak</Typography.Text>
          <div>
            <Typography.Text strong style={{ fontSize: 28, fontVariantNumeric: 'tabular-nums' }}>
              {formatMoney(total)}
            </Typography.Text>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(76px, 1fr))', gap: 8 }}>
          {METHODS.map((m) => {
            const disabled = m.key === 'debt' && (!allowDebt || !hasCustomer);
            return (
              <Button
                key={m.key}
                type={payments[m.key] === total && total > 0 ? 'primary' : 'default'}
                disabled={disabled}
                onClick={() => pickAll(m.key)}
                title={m.key === 'debt' && !hasCustomer ? 'Avval mijoz tanlang' : undefined}
              >
                {m.label}
              </Button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {METHODS.map((m) => {
            const disabled = m.key === 'debt' && (!allowDebt || !hasCustomer);
            return (
              <div
                key={m.key}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
              >
                <Typography.Text style={{ width: 96 }}>{m.label}</Typography.Text>
                <MoneyInput
                  value={payments[m.key]}
                  disabled={disabled}
                  placeholder={disabled ? 'Mijoz tanlang' : '0'}
                  onChange={(v) => setAmount(m.key, v ?? 0)}
                />
              </div>
            );
          })}
        </div>

        {payments.cash > 0 && (
          <>
            <Divider style={{ margin: '4px 0' }} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Typography.Text style={{ width: 96 }}>Berilgan naqd</Typography.Text>
              <MoneyInput value={cashReceived} onChange={(v) => setCashReceived(v ?? 0)} />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {quickCashAmounts(payments.cash).map((amt) => (
                <Button
                  key={amt}
                  size="small"
                  onClick={() => setCashReceived(amt)}
                >
                  {amt === payments.cash ? 'Aniq' : formatMoney(amt)}
                </Button>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Typography.Text strong>QAYTIM</Typography.Text>
              <Typography.Text strong style={{ fontSize: 22 }}>
                <MoneyText amount={change} />
              </Typography.Text>
            </div>
          </>
        )}

        {remaining !== 0 && (
          <Alert
            type="warning"
            showIcon
            title={`Qolgan summa: ${formatMoney(remaining)}`}
          />
        )}
        {errorText && <Alert type="error" showIcon title={errorText} />}
      </div>
    </Modal>
  );
}
