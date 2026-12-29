import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Input, Space, Switch, Table, Tag, Typography, theme } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EditOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useCustomers, type Customer } from '@/api/customers';
import { getErrorMessage } from '@/api/client';
import { useAuth } from '@/auth/useAuth';
import { EmptyState, ErrorState, MoneyText, PageHeader } from '@/components';
import { formatPhone } from '@/lib/format';
import CustomerDrawer from './CustomerDrawer';
import { canManageDebtLimit } from './debtLimit';

const { Text } = Typography;

export default function CustomersPage() {
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const { user } = useAuth();
  const showLimit = canManageDebtLimit(user?.role);

  const [search, setSearch] = useState('');
  const [hasDebt, setHasDebt] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);

  const query = useCustomers({
    search: search.trim() || undefined,
    hasDebt: hasDebt || undefined,
    page,
    pageSize,
  });

  const openCreate = () => {
    setEditing(null);
    setDrawerOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setDrawerOpen(true);
  };

  const columns: ColumnsType<Customer> = [
    {
      title: 'Ism',
      dataIndex: 'fullName',
      key: 'fullName',
      render: (name: string) => <Text strong>{name}</Text>,
    },
    {
      title: 'Telefon',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone: string) => formatPhone(phone),
    },
    {
      title: 'Qarz',
      dataIndex: 'debt',
      key: 'debt',
      align: 'right',
      sorter: (a, b) => a.debt - b.debt,
      defaultSortOrder: 'descend',
      render: (debt: number) => (
        <MoneyText
          amount={debt}
          bold={debt > 0}
          style={debt > 0 ? { color: token.colorError } : undefined}
        />
      ),
    },
    ...(showLimit
      ? [
          {
            title: 'Qarz limiti',
            dataIndex: 'debtLimit',
            key: 'debtLimit',
            align: 'right' as const,
            render: (limit: number | null) => {
              if (limit === null) return <Text type="secondary">Limitsiz</Text>;
              if (limit === 0) return <Text type="secondary">Qarzga bermaslik</Text>;
              return <MoneyText amount={limit} />;
            },
          },
        ]
      : []),
    {
      title: 'Holat',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'success' : 'default'}>{isActive ? 'Faol' : 'Nofaol'}</Tag>
      ),
    },
    {
      title: 'Amal',
      key: 'actions',
      width: 90,
      align: 'center',
      render: (_value, record) => (
        <Button
          type="text"
          icon={<EditOutlined />}
          onClick={(e) => {
            e.stopPropagation();
            openEdit(record);
          }}
        />
      ),
    },
  ];

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const totalDebt = query.data?.totals.debt ?? 0;

  return (
    <div>
      <PageHeader
        title="Mijozlar"
        description="Mijozlar ro'yxati va qarz nazorati"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Mijoz qo&apos;shish
          </Button>
        }
      />

      <div style={{ padding: '0 24px 24px' }}>
        <Space wrap style={{ marginBottom: 16 }}>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Ism yoki telefon bo'yicha qidirish"
            style={{ width: 280 }}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Space>
            <Switch
              checked={hasDebt}
              onChange={(checked) => {
                setHasDebt(checked);
                setPage(1);
              }}
            />
            <Text>Faqat qarzdorlar</Text>
          </Space>
        </Space>

        {query.isError ? (
          <ErrorState
            message={getErrorMessage(query.error)}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <Table<Customer>
            rowKey="id"
            loading={query.isLoading}
            columns={columns}
            dataSource={items}
            scroll={{ x: 640 }}
            onRow={(record) => ({
              onClick: () => void navigate(`/customers/${record.id}`),
              style: { cursor: 'pointer' },
            })}
            locale={{
              emptyText: (
                <EmptyState
                  title="Mijozlar topilmadi"
                  description="Yangi mijoz qo'shing yoki filtrni o'zgartiring"
                />
              ),
            }}
            pagination={{
              current: page,
              pageSize,
              total,
              showSizeChanger: true,
              onChange: (nextPage, nextSize) => {
                setPage(nextPage);
                setPageSize(nextSize);
              },
            }}
            summary={() => (
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={2}>
                  <Text strong>Jami qarz</Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">
                  <MoneyText
                    amount={totalDebt}
                    bold
                    style={totalDebt > 0 ? { color: token.colorError } : undefined}
                  />
                </Table.Summary.Cell>
                <Table.Summary.Cell index={3} colSpan={showLimit ? 3 : 2} />
              </Table.Summary.Row>
            )}
          />
        )}
      </div>

      <CustomerDrawer
        open={drawerOpen}
        customer={editing}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
