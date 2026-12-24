import { Button, Card, Divider, Skeleton, Switch, Typography } from 'antd';
import { PrinterOutlined, RollbackOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { DateText, EmptyState, ErrorState, MoneyText, PageHeader } from '@/components';
import {
  PAYMENT_LABEL,
  getAutoPrintReceipt,
  printReceipt,
  setAutoPrintReceipt,
} from '@/features/receipt/receiptHtml';
import { useSaleReceipt } from './salesApi';

/**
 * Sotuv tafsiloti va chek ko'rinishi (/sales/:id, T-38).
 * React JSX orqali xavfsiz chiziladi (`dangerouslySetInnerHTML` yo'q).
 */
export default function SaleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const saleId = Number(id);
  const receiptQuery = useSaleReceipt(saleId);
  const [autoPrint, setAutoPrint] = useState(getAutoPrintReceipt);

  const receipt = receiptQuery.data;

  const toggleAutoPrint = (checked: boolean) => {
    setAutoPrint(checked);
    setAutoPrintReceipt(checked);
  };

  return (
    <div style={{ maxWidth: 560, marginInline: 'auto', width: '100%' }}>
      <PageHeader
        title={receipt ? `Chek ${receipt.receiptNo}` : 'Chek'}
        onBack={() => navigate('/sales')}
        extra={
          receipt && (
            <Button
              type="primary"
              icon={<PrinterOutlined />}
              onClick={() => printReceipt(receipt)}
            >
              Chekni qayta chop etish
            </Button>
          )
        }
      />

      {receiptQuery.isLoading ? (
        <Card>
          <Skeleton active paragraph={{ rows: 6 }} />
        </Card>
      ) : receiptQuery.isError ? (
        <ErrorState
          message="Chek ma'lumotini yuklab bo'lmadi."
          onRetry={() => {
            void receiptQuery.refetch();
          }}
        />
      ) : !receipt ? (
        <EmptyState title="Chek topilmadi" description="Bunday sotuv mavjud emas." />
      ) : (
        <Card>
          <div style={{ textAlign: 'center', marginBottom: 8 }}>
            <Typography.Title level={5} style={{ margin: 0 }}>
              {receipt.storeName}
            </Typography.Title>
            <Typography.Text type="secondary">{receipt.branchName}</Typography.Text>
            {receipt.storeAddress && (
              <div>
                <Typography.Text type="secondary">{receipt.storeAddress}</Typography.Text>
              </div>
            )}
            {receipt.storePhone && (
              <div>
                <Typography.Text type="secondary">Tel: {receipt.storePhone}</Typography.Text>
              </div>
            )}
          </div>

          <Divider dashed style={{ margin: '10px 0' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography.Text type="secondary">Chek:</Typography.Text>
            <Typography.Text strong>{receipt.receiptNo}</Typography.Text>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography.Text type="secondary">Sana:</Typography.Text>
            <DateText value={receipt.createdAt} withTime />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography.Text type="secondary">Kassir:</Typography.Text>
            <Typography.Text>{receipt.cashier}</Typography.Text>
          </div>
          {receipt.customer && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography.Text type="secondary">Mijoz:</Typography.Text>
              <Typography.Text>{receipt.customer}</Typography.Text>
            </div>
          )}

          <Divider dashed style={{ margin: '10px 0' }} />

          {receipt.lines.map((line, idx) => (
            <div key={`${line.name}-${idx}`} style={{ marginBottom: 6 }}>
              <Typography.Text strong>{line.name}</Typography.Text>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <Typography.Text type="secondary">
                  {line.quantity} × <MoneyText amount={line.unitPrice} />
                </Typography.Text>
                <MoneyText amount={line.amount} />
              </div>
            </div>
          ))}

          <Divider dashed style={{ margin: '10px 0' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography.Text type="secondary">Tovar summasi</Typography.Text>
            <MoneyText amount={receipt.subtotal} />
          </div>
          {receipt.discountAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography.Text type="secondary">Chegirma</Typography.Text>
              <MoneyText amount={-receipt.discountAmount} colorize />
            </div>
          )}
          {receipt.deliveryFee > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography.Text type="secondary">Yetkazib berish</Typography.Text>
              <MoneyText amount={receipt.deliveryFee} />
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
            <Typography.Text strong>JAMI</Typography.Text>
            <MoneyText amount={receipt.total} bold />
          </div>

          <Divider dashed style={{ margin: '10px 0' }} />

          {receipt.payments.map((p, idx) => (
            <div key={`${p.method}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography.Text type="secondary">{PAYMENT_LABEL[p.method]}</Typography.Text>
              <MoneyText amount={p.amount} />
            </div>
          ))}
          {receipt.change !== null && receipt.change > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography.Text strong>Qaytim</Typography.Text>
              <MoneyText amount={receipt.change} bold />
            </div>
          )}
          {receipt.customerDebtAfter !== null && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography.Text strong>Jami qarzi</Typography.Text>
              <MoneyText amount={receipt.customerDebtAfter} bold />
            </div>
          )}

          {receipt.footer && (
            <>
              <Divider dashed style={{ margin: '10px 0' }} />
              <div style={{ textAlign: 'center' }}>
                <Typography.Text type="secondary">{receipt.footer}</Typography.Text>
              </div>
            </>
          )}

          <Divider style={{ margin: '16px 0 12px' }} />

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Switch checked={autoPrint} onChange={toggleAutoPrint} />
              <Typography.Text>Avtomatik chop etish</Typography.Text>
            </div>
            <Button
              icon={<RollbackOutlined />}
              disabled
              title="T-52 da ulanadi"
            >
              Qaytarish (T-52)
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
