import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button, Input, Space, Switch, Table, Tag, Typography, theme } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EditOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useSuppliers, type Supplier } from '@/api/suppliers';
import { getErrorMessage } from '@/api/client';
import { EmptyState, ErrorState, MoneyText, PageHeader } from '@/components';
import { formatPhone } from '@/lib/format';
import SupplierDrawer from './SupplierDrawer';

const { Text } = Typography;

export default function SuppliersPage() {
  const navigate = useNavigate();
  const { token } = theme.useToken();

  const [search, setSearch] = useState('');
  const [hasDebt, setHasDebt] = useState(false);
  const [includeInactive, setIncludeInactive] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);

  const query = useSuppliers({
    search: search.trim() || undefined,
    hasDebt: hasDebt || undefined,
    includeInactive: includeInactive || undefined,
    page,
    pageSize,
  });

  const openCreate = () => {
    setEditing(null);
    setDrawerOpen(true);
  };

  const openEdit = (supplier: Supplier) => {
    setEditing(supplier);
    setDrawerOpen(true);
  };

  const columns: ColumnsType<Supplier> = [
    {
      title: 'Nomi',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => <Text strong>{name}</Text>,
    },
    {
      title: 'Telefon',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone: string | null) =>
        phone ? formatPhone(phone) : <Text type="secondary">—</Text>,
    },
    {
      title: 'Bizning qarzimiz',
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
        title="Yetkazib beruvchilar"
        description="Yetkazib beruvchilar ro'yxati va ular bilan hisob-kitob"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Yetkazib beruvchi qo&apos;shish
          </Button>
        }
      />

      <div style={{ padding: '0 24px 24px' }}>
        <Space wrap style={{ marginBottom: 16 }}>
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Nom yoki telefon bo'yicha qidirish"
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
            <Text>Faqat qarzimiz bor</Text>
          </Space>
          <Space>
            <Switch
              checked={includeInactive}
              onChange={(checked) => {
                setIncludeInactive(checked);
                setPage(1);
              }}
            />
            <Text>Nofaollar</Text>
          </Space>
        </Space>

        {query.isError ? (
          <ErrorState
            message={getErrorMessage(query.error)}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <Table<Supplier>
            rowKey="id"
            loading={query.isLoading}
            columns={columns}
            dataSource={items}
            scroll={{ x: 600 }}
            onRow={(record) => ({
              onClick: () => void navigate(`/suppliers/${record.id}`),
              style: { cursor: 'pointer' },
            })}
            locale={{
              emptyText: (
                <EmptyState
                  title="Yetkazib beruvchilar topilmadi"
                  description="Yangi yetkazib beruvchi qo'shing yoki filtrni o'zgartiring"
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
                  <Text strong>Jami qarzimiz</Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">
                  <MoneyText
                    amount={totalDebt}
                    bold
                    style={totalDebt > 0 ? { color: token.colorError } : undefined}
                  />
                </Table.Summary.Cell>
                <Table.Summary.Cell index={3} colSpan={2} />
              </Table.Summary.Row>
            )}
          />
        )}
      </div>

      <SupplierDrawer
        open={drawerOpen}
        supplier={editing}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
