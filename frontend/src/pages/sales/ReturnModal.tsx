import { useState } from 'react';
import { Alert, Button, Divider, Input, InputNumber, Modal, Radio, Select, Typography } from 'antd';
import { MoneyText } from '@/components';
import { formatMoney } from '@/lib/format';
import {
  REFUND_METHOD_LABEL,
  RETURN_REASON_PRESETS,
  calculateReturnTotal,
  createReturnIdempotencyKey,
  mapReturnErrorMessage,
  maxReturnableQty,
  type RefundMethod,
  type ReturnableSale,
} from './returns';

interface ReturnModalProps {
  sale: ReturnableSale;
  open: boolean;
  submitting?: boolean;
  onCancel: () => void;
  /** `idempotencyKey` oyna sessiyasida o'zgarmaydi — xato bo'lsa qayta urinishda o'sha kalit ketadi. */
  onSubmit: (payload: {
    items: { saleItemId: number; quantity: number }[];
    refundMethod: RefundMethod;
    reason: string;
    idempotencyKey: string;
  }) => Promise<void>;
}

/**
 * Tovar qaytarish oynasi (T-52).
 * Oyna har ochilganda yangi `key` bilan chaqirilishi kerak (Idempotency-Key yangilanishi uchun).
 */
export default function ReturnModal({
  sale,
  open,
  submitting = false,
  onCancel,
  onSubmit,
}: ReturnModalProps) {
  const [idempotencyKey] = useState(createReturnIdempotencyKey);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [refundMethod, setRefundMethod] = useState<RefundMethod>('CASH');
  const [reasonPreset, setReasonPreset] = useState<string>(RETURN_REASON_PRESETS[0]);
  const [customReason, setCustomReason] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);

  const selectedItems = sale.items
    .map((item) => ({
      saleItemId: item.id,
      quantity: Math.min(quantities[item.id] ?? 0, maxReturnableQty(item)),
    }))
    .filter((i) => i.quantity > 0);

  const refundTotal = calculateReturnTotal(sale, quantities);
  const finalReason = customReason.trim() || reasonPreset;
  const debtAllowed = Boolean(sale.customer && sale.customer.debt >= refundTotal);
  const debtInvalid = refundMethod === 'DEBT' && !debtAllowed;
  const canSubmit = selectedItems.length > 0 && finalReason.length > 0 && !debtInvalid;

  const fillAll = () => {
    const all: Record<number, number> = {};
    for (const item of sale.items) {
      all[item.id] = maxReturnableQty(item);
    }
    setQuantities(all);
    setErrorText(null);
  };

  const submit = async () => {
    if (!canSubmit || submitting) return;
    setErrorText(null);
    try {
      await onSubmit({
        items: selectedItems,
        refundMethod,
        reason: finalReason,
        idempotencyKey,
      });
    } catch (err) {
      setErrorText(mapReturnErrorMessage(err));
    }
  };

  return (
    <Modal
      open={open}
      title={`Qaytarish — chek № ${sale.number}`}
      onCancel={onCancel}
      onOk={() => {
        void submit();
      }}
      okText={errorText ? 'Qayta urinish' : 'Qaytarishni tasdiqlash'}
      cancelText="Bekor qilish"
      okButtonProps={{ disabled: !canSubmit, loading: submitting, danger: true }}
      destroyOnHidden
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography.Text strong>Qaytariladigan tovarlar</Typography.Text>
          <Button size="small" onClick={fillAll}>
            Hammasini
          </Button>
        </div>

        {sale.items.map((item) => {
          const maxQty = maxReturnableQty(item);
          return (
            <div
              key={item.id}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                paddingBlock: 4,
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <Typography.Text strong>{item.productName}</Typography.Text>
                <div>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    Sotilgan: {item.quantity} · mumkin: {maxQty} · {formatMoney(item.unitPrice)}
                  </Typography.Text>
                </div>
              </div>
              <InputNumber
                min={0}
                max={maxQty}
                step={item.unit === 'PIECE' ? 1 : 0.5}
                precision={item.unit === 'PIECE' ? 0 : 3}
                disabled={maxQty <= 0}
                value={quantities[item.id] ?? 0}
                aria-label={`${item.productName} qaytarish miqdori`}
                onChange={(v) => {
                  setQuantities((prev) => ({ ...prev, [item.id]: v === null ? 0 : Number(v) }));
                  setErrorText(null);
                }}
                style={{ width: 92 }}
              />
            </div>
          );
        })}

        <Divider style={{ margin: '4px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Typography.Text strong>Qaytariladigan summa</Typography.Text>
          <Typography.Text strong style={{ fontSize: 20 }}>
            <MoneyText amount={refundTotal} />
          </Typography.Text>
        </div>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          Chegirma ulushi bilan hisoblangan (yakuniy summa serverdan olinadi).
        </Typography.Text>

        <div>
          <Typography.Text strong>Pulni qaytarish usuli</Typography.Text>
          <div style={{ marginTop: 6 }}>
            <Radio.Group
              value={refundMethod}
              onChange={(e) => setRefundMethod(e.target.value as RefundMethod)}
              style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
            >
              <Radio value="CASH">{REFUND_METHOD_LABEL.CASH}</Radio>
              <Radio value="CARD">{REFUND_METHOD_LABEL.CARD}</Radio>
              <Radio value="TRANSFER">{REFUND_METHOD_LABEL.TRANSFER}</Radio>
              {sale.customer && (
                <Radio value="DEBT" disabled={!debtAllowed}>
                  {REFUND_METHOD_LABEL.DEBT}
                </Radio>
              )}
            </Radio.Group>
          </div>
        </div>

        <div>
          <Typography.Text strong>Sabab</Typography.Text>
          <Select
            style={{ width: '100%', marginTop: 6 }}
            value={reasonPreset}
            options={RETURN_REASON_PRESETS.map((r) => ({ label: r, value: r }))}
            onChange={setReasonPreset}
          />
          <Input
            style={{ marginTop: 6 }}
            value={customReason}
            onChange={(e) => setCustomReason(e.target.value)}
            placeholder="Yoki o'zingiz yozing (ixtiyoriy)"
          />
        </div>

        {debtInvalid && (
          <Alert
            type="warning"
            showIcon
            title="Mijoz qarzi qaytarish summasidan kam — boshqa usulni tanlang."
          />
        )}
        {errorText && <Alert type="error" showIcon title={errorText} />}
      </div>
    </Modal>
  );
}
