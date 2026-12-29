import { useEffect, useRef, useState } from 'react';
import { Alert, Input, Modal, Typography, type InputRef } from 'antd';
import { formatMoney } from '@/lib/format';
import type { PosProduct } from './cart';
import { UNIT_SHORT, parseQtyInput } from './posFormat';

interface QtyDialogProps {
  /** Qaysi tovarni tortamiz. `null` bo'lsa oyna yopiq. */
  product: PosProduct | null;
  onOk: (qty: number) => void;
  onCancel: () => void;
}

/**
 * Kg/litr/metr tovarni savatchaga qo'shishdan oldin miqdorni so'raydi (T-21).
 * Kassir "1,250" deb yozadi — vergul ham, nuqta ham qabul qilinadi.
 */
export default function QtyDialog({ product, onOk, onCancel }: QtyDialogProps) {
  const [text, setText] = useState('1');
  const inputRef = useRef<InputRef>(null);

  // Har bir yangi tovarda oyna qaytadan yasaladi (PosPage'da key beriladi), shuning uchun text = '1'.
  useEffect(() => {
    if (!product) return undefined;
    // Modal ochilgach fokus maydonga tushadi — kassir darhol yoza oladi
    const t = setTimeout(() => inputRef.current?.focus({ cursor: 'all' }), 50);
    return () => clearTimeout(t);
  }, [product]);

  const qty = parseQtyInput(text);
  const invalid = qty <= 0;
  const tooMuch = product ? qty > product.available : false;

  const submit = () => {
    if (!product || invalid) return;
    onOk(Math.min(qty, product.available));
  };

  return (
    <Modal
      open={product !== null}
      title="Miqdorni kiriting"
      okText="Savatchaga qo'shish"
      cancelText="Bekor qilish"
      onOk={submit}
      onCancel={onCancel}
      okButtonProps={{ disabled: invalid }}
      destroyOnHidden
    >
      {product && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <Typography.Text strong>{product.name}</Typography.Text>
            <br />
            <Typography.Text type="secondary">
              1 {UNIT_SHORT[product.unit]} — {formatMoney(product.salePrice)} · qoldiq:{' '}
              {product.available} {UNIT_SHORT[product.unit]}
            </Typography.Text>
          </div>

          <Input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onPressEnter={submit}
            addonAfter={UNIT_SHORT[product.unit]}
            placeholder="1,250"
            inputMode="decimal"
            status={invalid ? 'error' : undefined}
          />

          {invalid && <Alert type="error" showIcon title="Miqdor 0 dan katta bo'lishi kerak" />}
          {tooMuch && (
            <Alert
              type="warning"
              showIcon
              title={`Qoldiq faqat ${product.available} ${UNIT_SHORT[product.unit]}; shu miqdorda qo'shiladi`}
            />
          )}
          {!invalid && (
            <Typography.Text type="secondary">
              Summa: {formatMoney(Math.round(product.salePrice * Math.min(qty, product.available)))}
            </Typography.Text>
          )}
        </div>
      )}
    </Modal>
  );
}
