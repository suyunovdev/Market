import { Button, Divider, InputNumber, Segmented, Tooltip, Typography, theme } from 'antd';
import {
  DeleteOutlined,
  MinusOutlined,
  PlusOutlined,
  UserOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { EmptyState, MoneyText } from '@/components';
import { formatMoney } from '@/lib/format';
import { lineAmount, type CartLine } from './cart';
import { UNIT_SHORT, qtyStep } from './posFormat';
import type { Discount } from './usePosCart';

interface CartPanelProps {
  lines: CartLine[];
  selectedId: number | null;
  onSelect: (productId: number) => void;
  onStepQty: (productId: number, delta: number) => void;
  onSetQty: (productId: number, qty: number) => void;
  onRemove: (productId: number) => void;
  subtotal: number;
  discount: Discount | null;
  onDiscountChange: (next: Discount | null) => void;
  total: number;
  customerName: string;
  onCustomerClick: () => void;
  onPay: () => void;
  /** Mobil Drawer ichida to'liq kenglikda ochilishi uchun. */
  fullWidth?: boolean;
}

export default function CartPanel({
  lines,
  selectedId,
  onSelect,
  onStepQty,
  onSetQty,
  onRemove,
  subtotal,
  discount,
  onDiscountChange,
  total,
  customerName,
  onCustomerClick,
  onPay,
  fullWidth = false,
}: CartPanelProps) {
  const { token } = theme.useToken();
  const discountType = discount?.type ?? 'PERCENT';
  const discountValue = discount?.value ?? 0;

  const changeDiscount = (type: Discount['type'], value: number | null) => {
    onDiscountChange(value && value > 0 ? { type, value } : null);
  };

  return (
    <aside
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: fullWidth ? '100%' : 400,
        flex: fullWidth ? 1 : 'none',
        borderLeft: fullWidth ? 'none' : `1px solid ${token.colorBorderSecondary}`,
        background: token.colorBgContainer,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
        }}
      >
        <Typography.Text strong style={{ fontSize: 16 }}>
          Savatcha
        </Typography.Text>
        <Typography.Text type="secondary">
          {lines.length} xil tovar
        </Typography.Text>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', paddingInline: 16 }}>
        {lines.length === 0 ? (
          <EmptyState
            title="Savatcha bo'sh"
            description="Chapdan tovar tanlang yoki shtrix-kodni skaner qiling"
          />
        ) : (
          lines.map((line) => {
            const selected = line.productId === selectedId;
            const step = qtyStep(line.unit);
            const maxed = line.quantity >= line.available;
            return (
              <div
                key={line.productId}
                onClick={() => onSelect(line.productId)}
                style={{
                  padding: '10px 8px',
                  borderRadius: token.borderRadius,
                  marginBottom: 6,
                  cursor: 'pointer',
                  border: `1px solid ${selected ? token.colorPrimary : 'transparent'}`,
                  background: selected ? token.colorPrimaryBg : 'transparent',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <Typography.Text strong ellipsis={{ tooltip: line.name }}>
                    {line.name}
                  </Typography.Text>
                  <Tooltip title="O'chirish (Delete)">
                    <Button
                      type="text"
                      size="small"
                      danger
                      aria-label={`${line.name} ni o'chirish`}
                      icon={<DeleteOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(line.productId);
                      }}
                    />
                  </Tooltip>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginTop: 4,
                  }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 4 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      size="small"
                      icon={<MinusOutlined />}
                      aria-label="Kamaytirish"
                      onClick={() => onStepQty(line.productId, -step)}
                    />
                    <InputNumber
                      size="small"
                      style={{ width: 76 }}
                      value={line.quantity}
                      min={0}
                      max={line.available}
                      step={step}
                      precision={line.unit === 'PIECE' ? 0 : 3}
                      aria-label="Miqdor"
                      onChange={(v) => {
                        if (v !== null) onSetQty(line.productId, Number(v));
                      }}
                    />
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      {UNIT_SHORT[line.unit]}
                    </Typography.Text>
                    <Button
                      size="small"
                      icon={<PlusOutlined />}
                      aria-label="Oshirish"
                      disabled={maxed}
                      onClick={() => onStepQty(line.productId, step)}
                    />
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <MoneyText amount={lineAmount(line)} bold />
                    <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                      {formatMoney(line.unitPrice)} × {line.quantity}
                    </Typography.Text>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div
        style={{
          flex: 'none',
          padding: 16,
          borderTop: `1px solid ${token.colorBorderSecondary}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <Button icon={<UserOutlined />} onClick={onCustomerClick} block>
          Mijoz: {customerName} (F4)
        </Button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Typography.Text type="secondary">Chegirma</Typography.Text>
          <Segmented
            size="small"
            value={discountType}
            options={[
              { label: 'Foiz %', value: 'PERCENT' },
              { label: "So'm", value: 'AMOUNT' },
            ]}
            onChange={(t) => changeDiscount(t as Discount['type'], discountValue)}
          />
          <InputNumber
            size="small"
            style={{ flex: 1, minWidth: 0 }}
            min={0}
            max={discountType === 'PERCENT' ? 100 : subtotal}
            precision={0}
            value={discountValue || null}
            placeholder="0"
            aria-label="Chegirma"
            onChange={(v) => changeDiscount(discountType, v === null ? null : Number(v))}
          />
        </div>

        <Divider style={{ margin: '2px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography.Text type="secondary">Tovar summasi</Typography.Text>
          <MoneyText amount={subtotal} />
        </div>
        {discount && subtotal - total > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography.Text type="secondary">Chegirma</Typography.Text>
            <MoneyText amount={-(subtotal - total)} colorize />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Typography.Text strong style={{ fontSize: 16 }}>
            JAMI
          </Typography.Text>
          <Typography.Text strong style={{ fontSize: 26, fontVariantNumeric: 'tabular-nums' }}>
            {formatMoney(total)}
          </Typography.Text>
        </div>

        <Button
          type="primary"
          size="large"
          block
          icon={<WalletOutlined />}
          disabled={lines.length === 0}
          onClick={onPay}
        >
          To'lov (F8)
        </Button>
      </div>
    </aside>
  );
}
