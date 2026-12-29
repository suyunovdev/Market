import React, { useState } from 'react';
import { Card, Col, Row, Skeleton, Space, Typography, message } from 'antd';
import {
  BranchSelect,
  ConfirmButton,
  CustomerSelect,
  DateRangeFilter,
  DateText,
  EmptyState,
  ErrorState,
  MoneyInput,
  MoneyText,
  PageHeader,
  PhoneInput,
  ProductSelect,
  QuantityInput,
  StatusTag,
  SupplierSelect,
  type CustomerOption,
  type DateRangeValue,
  type ProductOption,
  getDateRangePreset,
} from '../../components';

const { Text } = Typography;

const MOCK_PRODUCTS: ProductOption[] = [
  { id: 1, name: 'Coca-Cola 1,5 l', barcode: '4780004000015', unit: 'PIECE', salePrice: 16000, available: 24 },
  { id: 2, name: 'Olma Gold', barcode: null, unit: 'KG', salePrice: 12000, available: 50.5 },
];

const INITIAL_CUSTOMERS: CustomerOption[] = [
  { id: 1, fullName: 'Karimov Aziz', phone: '+998901234567', debt: 90000 },
  { id: 2, fullName: 'Yusupova Dilnoza', phone: '+998935554433', debt: 0 },
];

const MOCK_SUPPLIERS = [
  { id: 1, name: 'Baraka Distribution', phone: '+998712000001', debt: 450000 },
  { id: 2, name: 'Mega Savdo', phone: null, debt: 0 },
];

const MOCK_BRANCHES = [
  { id: 1, name: 'Asosiy filial' },
  { id: 2, name: 'Chilonzor filiali' },
];

/**
 * Komponentlar vitrini (/dev/components, T-22).
 * Har bir loyiha komponenti 4 ta holatda (oddiy, xato, o'chirilgan, yuklanmoqda) ko'rsatiladi.
 */
export const ComponentsShowcase: React.FC = () => {
  const [phone, setPhone] = useState('+998901234567');
  const [money, setMoney] = useState<number | null>(350000);
  const [qtyKg, setQtyKg] = useState<number | null>(1.25);
  const [qtyPiece, setQtyPiece] = useState<number | null>(3);
  const [productId, setProductId] = useState<number | undefined>();
  const [customers, setCustomers] = useState<CustomerOption[]>(INITIAL_CUSTOMERS);
  const [customerId, setCustomerId] = useState<number | undefined>();
  const [supplierId, setSupplierId] = useState<number | undefined>();
  const [branchId, setBranchId] = useState<number | undefined>(1);
  const [range, setRange] = useState<DateRangeValue>(() => getDateRangePreset('today'));

  const nowIso = new Date().toISOString();

  return (
    <div style={{ padding: 24, backgroundColor: 'var(--ant-color-bg-layout)', minHeight: '100vh' }}>
      <PageHeader
        title="Loyiha komponentlari vitrini"
        description="Market umumiy komponentlari va ularning 4 holati (T-22)"
        breadcrumbs={[
          { title: 'Bosh sahifa', href: '/' },
          { title: 'Dev' },
          { title: 'Komponentlar' },
        ]}
      />

      <Space orientation="vertical" size={24} style={{ width: '100%' }}>
        <Card title="1. PhoneInput (Telefon raqami)">
          <Row gutter={[16, 16]}>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>Oddiy:</Text>
              <PhoneInput value={phone} onChange={(val) => setPhone(val)} />
              <Text type="secondary" style={{ fontSize: 12 }}>Qiymat: {phone}</Text>
            </Col>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>Xato:</Text>
              <PhoneInput status="error" value="123" />
            </Col>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>Nofaol:</Text>
              <PhoneInput disabled value="+998901234567" />
            </Col>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>Yuklanmoqda:</Text>
              <Skeleton.Input active block style={{ height: 32 }} />
            </Col>
          </Row>
        </Card>

        <Card title="2. MoneyInput va QuantityInput">
          <Row gutter={[16, 16]}>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>MoneyInput:</Text>
              <MoneyInput value={money ?? 0} onChange={setMoney} />
            </Col>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>QuantityInput (KG):</Text>
              <QuantityInput unit="KG" value={qtyKg ?? 0} onChange={setQtyKg} />
            </Col>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>QuantityInput (PIECE):</Text>
              <QuantityInput unit="PIECE" value={qtyPiece ?? 0} onChange={setQtyPiece} />
            </Col>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>Xato / Nofaol:</Text>
              <QuantityInput unit="KG" status="error" disabled value={0} />
            </Col>
          </Row>
        </Card>

        <Card title="3. ProductSelect va CustomerSelect">
          <Row gutter={[16, 16]}>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>ProductSelect:</Text>
              <ProductSelect products={MOCK_PRODUCTS} value={productId} onChange={(id) => setProductId(id)} />
            </Col>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>ProductSelect (loading):</Text>
              <ProductSelect products={MOCK_PRODUCTS} loading />
            </Col>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>CustomerSelect (+ Yangi mijoz):</Text>
              <CustomerSelect
                customers={customers}
                value={customerId}
                onChange={(id) => setCustomerId(id)}
                onCreateCustomer={async (input) => {
                  const created: CustomerOption = { id: Date.now(), ...input, debt: 0 };
                  setCustomers((prev) => [...prev, created]);
                  message.success(`Mijoz qo'shildi: ${created.fullName}`);
                  return created;
                }}
              />
            </Col>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>CustomerSelect (xato):</Text>
              <CustomerSelect customers={customers} status="error" disabled />
            </Col>
          </Row>
        </Card>

        <Card title="4. SupplierSelect, BranchSelect va DateRangeFilter">
          <Row gutter={[16, 16]}>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>SupplierSelect:</Text>
              <SupplierSelect suppliers={MOCK_SUPPLIERS} value={supplierId} onChange={(id) => setSupplierId(id)} />
            </Col>
            <Col xs={24} md={6}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>BranchSelect (Hamma filiallar):</Text>
              <BranchSelect branches={MOCK_BRANCHES} includeAll value={branchId} onChange={setBranchId} />
            </Col>
            <Col xs={24} md={12}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>DateRangeFilter:</Text>
              <DateRangeFilter value={range} onChange={(next) => setRange(next)} />
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Tanlangan: {range.from} — {range.to}
                </Text>
              </div>
            </Col>
          </Row>
        </Card>

        <Card title="5. MoneyText, DateText va StatusTag">
          <Row gutter={[16, 16]}>
            <Col xs={24} md={8}>
              <Space wrap>
                <MoneyText amount={350000} colorize bold />
                <MoneyText amount={-50000} colorize bold />
                <MoneyText amount={0} colorize />
              </Space>
            </Col>
            <Col xs={24} md={8}>
              <Space wrap>
                <DateText value={nowIso} />
                <DateText value={nowIso} withTime />
                <DateText value={nowIso} onlyTime />
              </Space>
            </Col>
            <Col xs={24} md={8}>
              <Space wrap>
                <StatusTag type="role" value="OWNER" />
                <StatusTag type="role" value="MANAGER" />
                <StatusTag type="role" value="CASHIER" />
                <StatusTag type="role" value="STOREKEEPER" />
                <StatusTag type="role" value="UNKNOWN_ROLE" />
              </Space>
            </Col>
          </Row>
        </Card>

        <Card title="6. ConfirmButton">
          <Space wrap>
            <ConfirmButton
              title="Sotuvni bekor qilmoqchimisiz?"
              description="Ushbu amalni ortga qaytarib bo'lmaydi."
              danger
              onConfirm={() => {
                message.success('Bekor qilindi');
              }}
            >
              Sotuvni bekor qilish
            </ConfirmButton>
            <ConfirmButton title="Tasdiqlash" loading onConfirm={() => {}}>
              Yuklanmoqda
            </ConfirmButton>
            <ConfirmButton title="Tasdiqlash" disabled onConfirm={() => {}}>
              Nofaol tugma
            </ConfirmButton>
          </Space>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Card title="7. EmptyState">
              <EmptyState title="Tovarlar ro'yxati bo'sh" description="Hozircha tovar qo'shilmagan." />
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card title="8. ErrorState">
              <ErrorState
                title="Tarmoq xatosi"
                message="Server bilan ulanish uzildi."
                onRetry={() => message.info('Qayta yuklanmoqda...')}
              />
            </Card>
          </Col>
        </Row>
      </Space>
    </div>
  );
};

export default ComponentsShowcase;
