import { Button, Card, Descriptions, Divider, Tag, Typography } from 'antd';
import { ArrowLeftOutlined, WalletOutlined } from '@ant-design/icons';
import { MoneyText } from '@/components';
import { formatPhone } from '@/lib/format';

export interface PosOrderItem {
  productId: number;
  productName: string;
  unit: 'PIECE' | 'KG' | 'LITER' | 'METER';
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface PosOrder {
  id: number;
  number: number;
  customerName: string;
  customerPhone: string;
  deliveryType: 'PICKUP' | 'DELIVERY';
  address: string | null;
  note: string | null;
  items: PosOrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}

interface OrderCheckoutPanelProps {
  order: PosOrder;
  onBack: () => void;
  /** To'lov oynasini qarz usulisiz ochadi (arxitektura.md 7.11: debt = 0). */
  onPay: (order: PosOrder) => void;
}

/**
 * Kassada onlayn buyurtmani topshirish ko'rinishi (/pos?orderId=..., T-64).
 * Tovarlar va narxlar o'zgartirilmaydi — faqat ko'rib, to'lab topshiriladi.
 */
export default function OrderCheckoutPanel({ order, onBack, onPay }: OrderCheckoutPanelProps) {
  return (
    <Card
      title={`Buyurtma № ${order.number}`}
      extra={
        <Tag color={order.deliveryType === 'DELIVERY' ? 'blue' : 'default'}>
          {order.deliveryType === 'DELIVERY' ? 'Yetkazib berish' : 'Olib ketish'}
        </Tag>
      }
      style={{ maxWidth: 640, width: '100%', marginInline: 'auto' }}
    >
      <Descriptions column={1} bordered size="small">
        <Descriptions.Item label="Xaridor">{order.customerName}</Descriptions.Item>
        <Descriptions.Item label="Telefon">{formatPhone(order.customerPhone)}</Descriptions.Item>
        {order.address && <Descriptions.Item label="Manzil">{order.address}</Descriptions.Item>}
        {order.note && <Descriptions.Item label="Izoh">{order.note}</Descriptions.Item>}
      </Descriptions>

      <Divider style={{ margin: '14px 0' }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {order.items.map((item) => (
          <div
            key={item.productId}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}
          >
            <div style={{ minWidth: 0 }}>
              <Typography.Text strong>{item.productName}</Typography.Text>
              <div>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {item.quantity} × <MoneyText amount={item.unitPrice} />
                </Typography.Text>
              </div>
            </div>
            <MoneyText amount={item.amount} bold />
          </div>
        ))}
      </div>

      <Divider style={{ margin: '14px 0' }} />

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <Typography.Text type="secondary">Tovar summasi</Typography.Text>
        <MoneyText amount={order.subtotal} />
      </div>
      {order.deliveryFee > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          <Typography.Text type="secondary">Yetkazib berish</Typography.Text>
          <MoneyText amount={order.deliveryFee} />
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 8 }}>
        <Typography.Text strong style={{ fontSize: 16 }}>
          JAMI
        </Typography.Text>
        <Typography.Text strong style={{ fontSize: 24 }}>
          <MoneyText amount={order.total} />
        </Typography.Text>
      </div>
      <Typography.Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
        Onlayn buyurtmani qarzga topshirib bo'lmaydi (faqat Naqd, Karta yoki O'tkazma).
      </Typography.Text>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
          Buyurtmalarga qaytish
        </Button>
        <Button type="primary" size="large" icon={<WalletOutlined />} onClick={() => onPay(order)}>
          To'lov va topshirish
        </Button>
      </div>
    </Card>
  );
}
