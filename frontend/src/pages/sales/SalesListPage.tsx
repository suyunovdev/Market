import { useState } from 'react';
import { Button, Card, Input, Skeleton, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EyeOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { useAuth } from '@/auth/useAuth';
import { DateText, EmptyState, ErrorState, MoneyText, PageHeader } from '@/components';
import { useSalesList, type SaleShort } from './salesApi';

/**
 * Sotuvlar tarixi (/sales, T-38).
 * Kassir faqat o'z smenasidagi sotuvlarni ko'radi (backend T-34 filtri bilan).
 */
export default function SalesListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [numberQuery, setNumberQuery] = useState('');
  const salesQuery = useSalesList(numberQuery);

  const columns: ColumnsType<SaleShort> = [
    {
      title: 'Chek №',
      dataIndex: 'number',
      width: 110,
      render: (num: number) => <Typography.Text strong>№ {num}</Typography.Text>,
    },
    {
      title: 'Vaqt',
      dataIndex: 'createdAt',
      width: 150,
      render: (v: string) => <DateText value={v} withTime />,
    },
    {
      title: 'Manba',
      dataIndex: 'source',
      width: 100,
      render: (src: SaleShort['source']) => (
        <Tag color={src === 'ONLINE' ? 'blue' : 'default'}>
          {src === 'ONLINE' ? 'Onlayn' : 'Kassa'}
        </Tag>
      ),
    },
    {
      title: 'Kassir',
      dataIndex: ['cashier', 'fullName'],
      width: 150,
    },
    {
      title: 'Mijoz',
      dataIndex: 'customer',
      width: 160,
      render: (c: SaleShort['customer']) => c?.fullName ?? '—',
    },
    {
      title: 'Tovar',
      dataIndex: 'itemsCount',
      width: 80,
      align: 'right',
    },
    {
      title: 'Summa',
      dataIndex: 'total',
      width: 130,
      align: 'right',
      render: (v: number) => <MoneyText amount={v} bold />,
    },
    {
      title: 'Qaytarilgan',
      dataIndex: 'returnedAmount',
      width: 130,
      align: 'right',
      render: (v: number) => (v > 0 ? <MoneyText amount={-v} colorize /> : '—'),
    },
    {
      title: '',
      key: 'action',
      width: 110,
      render: (_, row) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/sales/${row.id}`)}
        >
          Chek
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Sotuvlar tarixi"
        description={
          user?.role === 'CASHIER'
            ? "O'z smenalaringizdagi sotuvlar (hozircha soxta ma'lumot — T-34 merge bo'lgach ulanadi)"
            : "Barcha sotuvlar va cheklar (hozircha soxta ma'lumot — T-34 merge bo'lgach ulanadi)"
        }
      />

      <Card>
        <div style={{ marginBottom: 16, maxWidth: 320 }}>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Chek raqami bo'yicha qidirish (masalan: 128)"
            value={numberQuery}
            onChange={(e) => setNumberQuery(e.target.value)}
          />
        </div>

        {salesQuery.isLoading ? (
          <Skeleton active paragraph={{ rows: 5 }} />
        ) : salesQuery.isError ? (
          <ErrorState
            message="Sotuvlar ro'yxatini yuklab bo'lmadi."
            onRetry={() => {
              void salesQuery.refetch();
            }}
          />
        ) : !salesQuery.data?.items.length ? (
          <EmptyState
            title="Sotuv topilmadi"
            description={numberQuery ? `№ ${numberQuery} bo'yicha sotuv yo'q` : "Hali sotuvlar yo'q"}
          />
        ) : (
          <Table<SaleShort>
            rowKey="id"
            columns={columns}
            dataSource={salesQuery.data.items}
            scroll={{ x: 960 }}
            pagination={{ pageSize: 20, hideOnSinglePage: true }}
          />
        )}
      </Card>
    </div>
  );
}
