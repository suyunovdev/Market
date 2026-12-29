import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button, Card, DatePicker, Space, Statistic, Table, Tabs, Typography, theme } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Dayjs } from 'dayjs';
import { DollarOutlined, PhoneOutlined } from '@ant-design/icons';
import {
  useCustomerDetail,
  useCustomerLedger,
  useCustomerSales,
  type CustomerSaleShort,
  type LedgerEntry,
} from '@/api/ledgers';
import { getErrorMessage } from '@/api/client';
import { useAuth } from '@/auth/useAuth';
import {
  DateText,
  EmptyState,
  ErrorState,
  MoneyText,
  PageHeader,
} from '@/components';
import { formatPhone } from '@/lib/format';
import CustomerPaymentModal from './CustomerPaymentModal';
import { formatSignedAmount, ledgerTypeLabel } from './paymentHelpers';

const { Text } = Typography;

export default function CustomerDetailPage() {
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const { user } = useAuth();
  const { id } = useParams();
  const customerId = Number(id);
  const showLimit = user?.role === 'OWNER' || user?.role === 'MANAGER';

  const [range, setRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [salesPage, setSalesPage] = useState(1);
  const [payOpen, setPayOpen] = useState(false);

  const ledgerParams = {
    from: range?.[0]?.format('YYYY-MM-DD') || undefined,
    to: range?.[1]?.format('YYYY-MM-DD') || undefined,
  };

  const detailQuery = useCustomerDetail(customerId);
  const ledgerQuery = useCustomerLedger(customerId, ledgerParams);
  const salesQuery = useCustomerSales(customerId, salesPage, 20);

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

  const customer = detailQuery.data;
  const ledgerColumns: ColumnsType<LedgerEntry> = [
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
          {row.type === 'SALE' ? (
            <Link to={`/sales/${row.refId}`}>
              Sotuv №{row.refNumber ?? row.refId}
            </Link>
          ) : (
            <Text>{ledgerTypeLabel(row.type)}</Text>
          )}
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

  const salesColumns: ColumnsType<CustomerSaleShort> = [
    {
      title: 'Chek',
      dataIndex: 'number',
      key: 'number',
      render: (num: number, row) => <Link to={`/sales/${row.id}`}>№{num}</Link>,
    },
    {
      title: 'Sana',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => <DateText value={date} withTime />,
    },
    {
      title: 'Tovarlar',
      dataIndex: 'itemsCount',
      key: 'itemsCount',
      align: 'right',
    },
    {
      title: 'Summa',
      dataIndex: 'total',
      key: 'total',
      align: 'right',
      render: (total: number) => <MoneyText amount={total} bold />,
    },
    {
      title: 'Qaytarilgan',
      dataIndex: 'returnedAmount',
      key: 'returnedAmount',
      align: 'right',
      render: (ret: number) =>
        ret > 0 ? <MoneyText amount={-ret} colorize /> : <Text type="secondary">—</Text>,
    },
  ];

  return (
    <div>
      <PageHeader
        title={customer?.fullName ?? 'Mijoz kartasi'}
        onBack={() => void navigate('/customers')}
        description={
          customer ? (
            <Space size={16} wrap>
              <a href={`tel:${customer.phone}`}>
                <PhoneOutlined /> {formatPhone(customer.phone)}
              </a>
              {customer.note && <Text type="secondary">{customer.note}</Text>}
            </Space>
          ) : undefined
        }
        extra={
          <Button
            type="primary"
            icon={<DollarOutlined />}
            disabled={!customer || customer.debt <= 0}
            onClick={() => setPayOpen(true)}
          >
            Qarz to&apos;lovi
          </Button>
        }
      />

      <div style={{ padding: '0 24px 24px' }}>
        <Space wrap size={16} style={{ marginBottom: 20 }}>
          <Card size="small" style={{ minWidth: 200 }}>
            <Statistic
              title="Hozirgi qarz"
              value={customer?.debt ?? 0}
              formatter={() => (
                <MoneyText
                  amount={customer?.debt ?? 0}
                  bold
                  style={{
                    fontSize: 22,
                    color: (customer?.debt ?? 0) > 0 ? token.colorError : token.colorSuccess,
                  }}
                />
              )}
            />
          </Card>

          {showLimit && customer && (
            <Card size="small" style={{ minWidth: 200 }}>
              <Statistic
                title="Qarz limiti"
                value={customer.debtLimit ?? 0}
                formatter={() => {
                  if (customer.debtLimit === null) return <Text>Limitsiz</Text>;
                  if (customer.debtLimit === 0) return <Text>Qarzga bermaslik</Text>;
                  return <MoneyText amount={customer.debtLimit} bold />;
                }}
              />
            </Card>
          )}
        </Space>

        <Tabs
          items={[
            {
              key: 'ledger',
              label: 'Qarz daftar',
              children: (
                <>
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
                      columns={ledgerColumns}
                      dataSource={ledgerQuery.data ?? []}
                      scroll={{ x: 560 }}
                      pagination={false}
                      locale={{
                        emptyText: <EmptyState title="Qarz daftar yozuvlari yo'q" />,
                      }}
                    />
                  )}
                </>
              ),
            },
            {
              key: 'sales',
              label: 'Xaridlar',
              children: salesQuery.isError ? (
                <ErrorState
                  message={getErrorMessage(salesQuery.error)}
                  onRetry={() => void salesQuery.refetch()}
                />
              ) : (
                <Table<CustomerSaleShort>
                  rowKey="id"
                  loading={salesQuery.isLoading}
                  columns={salesColumns}
                  dataSource={salesQuery.data?.items ?? []}
                  scroll={{ x: 560 }}
                  pagination={{
                    current: salesPage,
                    pageSize: 20,
                    total: salesQuery.data?.total ?? 0,
                    onChange: setSalesPage,
                  }}
                  locale={{
                    emptyText: <EmptyState title="Xaridlar topilmadi" />,
                  }}
                />
              ),
            },
          ]}
        />
      </div>

      {customer && (
        <CustomerPaymentModal
          open={payOpen}
          customerId={customer.id}
          customerName={customer.fullName}
          currentDebt={customer.debt}
          onClose={() => setPayOpen(false)}
        />
      )}
    </div>
  );
}
