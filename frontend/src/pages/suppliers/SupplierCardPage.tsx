import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Button, Card, DatePicker, Space, Statistic, Table, Typography, theme } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Dayjs } from 'dayjs';
import { DollarOutlined, PhoneOutlined } from '@ant-design/icons';
import { useSupplierDetail, useSupplierLedger, type LedgerEntry } from '@/api/ledgers';
import { getErrorMessage } from '@/api/client';
import { useAuth } from '@/auth/useAuth';
import { DateText, EmptyState, ErrorState, MoneyText, PageHeader } from '@/components';
import { formatPhone } from '@/lib/format';
import {
  canPaySupplier,
  formatSignedAmount,
  ledgerTypeLabel,
} from '@/pages/customers/paymentHelpers';
import SupplierPaymentModal from './SupplierPaymentModal';

const { Text } = Typography;

export default function SupplierDetailPage() {
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const { user } = useAuth();
  const { id } = useParams();
  const supplierId = Number(id);
  const canPay = canPaySupplier(user?.role);

  const [range, setRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [payOpen, setPayOpen] = useState(false);

  const ledgerParams = {
    from: range?.[0]?.format('YYYY-MM-DD') || undefined,
    to: range?.[1]?.format('YYYY-MM-DD') || undefined,
  };

  const detailQuery = useSupplierDetail(supplierId);
  const ledgerQuery = useSupplierLedger(supplierId, ledgerParams);

  if (detailQuery.isError) {
    return (
      <div style={{ padding: 24 }}>
        <ErrorState
          message={getErrorMessage(detailQuery.error)}
          onRetry={() => void detailQuery.refetch()}
        />
      </div>
    );
  }

  const supplier = detailQuery.data;
  const columns: ColumnsType<LedgerEntry> = [
    {
      title: 'Sana',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => <DateText value={date} withTime />,
    },
    {
      title: 'Amal',
      key: 'type',
      render: (_value, row) => (
        <Space direction="vertical" size={0}>
          <Text>
            {ledgerTypeLabel(row.type)}
            {row.refNumber ? ` №${row.refNumber}` : ''}
          </Text>
          {row.note && (
            <Text type="secondary" style={{ fontSize: 12 }}>
              {row.note}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: 'Summa',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      render: (amount: number) => (
        <Text
          strong
          style={{
            color:
              amount > 0 ? token.colorError : amount < 0 ? token.colorSuccess : token.colorText,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {formatSignedAmount(amount)}
        </Text>
      ),
    },
    {
      title: 'Qoldiq',
      dataIndex: 'balanceAfter',
      key: 'balanceAfter',
      align: 'right',
      render: (balance: number) => <MoneyText amount={balance} bold />,
    },
  ];

  return (
    <div>
      <PageHeader
        title={supplier?.name ?? 'Yetkazib beruvchi'}
        onBack={() => void navigate('/suppliers')}
        description={
          supplier ? (
            <Space size={16} wrap>
              {supplier.phone && (
                <a href={`tel:${supplier.phone}`}>
                  <PhoneOutlined /> {formatPhone(supplier.phone)}
                </a>
              )}
              {supplier.note && <Text type="secondary">{supplier.note}</Text>}
            </Space>
          ) : undefined
        }
        extra={
          canPay ? (
            <Button
              type="primary"
              icon={<DollarOutlined />}
              disabled={!supplier || supplier.debt <= 0}
              onClick={() => setPayOpen(true)}
            >
              To&apos;lov
            </Button>
          ) : undefined
        }
      />

      <div style={{ padding: '0 24px 24px' }}>
        <Space wrap size={16} style={{ marginBottom: 20 }}>
          <Card size="small" style={{ minWidth: 220 }}>
            <Statistic
              title="Bizning qarzimiz"
              value={supplier?.debt ?? 0}
              formatter={() => (
                <MoneyText
                  amount={supplier?.debt ?? 0}
                  bold
                  style={{
                    fontSize: 22,
                    color: (supplier?.debt ?? 0) > 0 ? token.colorError : token.colorSuccess,
                  }}
                />
              )}
            />
          </Card>
        </Space>

        <Space style={{ marginBottom: 16 }}>
          <DatePicker.RangePicker
            value={range}
            onChange={(values) => setRange(values)}
            format="DD.MM.YYYY"
          />
        </Space>

        {ledgerQuery.isError ? (
          <ErrorState
            message={getErrorMessage(ledgerQuery.error)}
            onRetry={() => void ledgerQuery.refetch()}
          />
        ) : (
          <Table<LedgerEntry>
            rowKey={(r) => `${r.type}-${r.refId}-${r.date}`}
            loading={ledgerQuery.isLoading}
            columns={columns}
            dataSource={ledgerQuery.data ?? []}
            scroll={{ x: 560 }}
            pagination={false}
            locale={{
              emptyText: <EmptyState title="Hisob-kitob yozuvlari yo'q" />,
            }}
          />
        )}
      </div>

      {supplier && canPay && (
        <SupplierPaymentModal
          open={payOpen}
          supplierId={supplier.id}
          currentDebt={supplier.debt}
          onClose={() => setPayOpen(false)}
        />
      )}
    </div>
  );
}
