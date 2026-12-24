import { useState } from 'react';
import { Alert, Button, Card, Descriptions, Skeleton, Tag, Typography } from 'antd';
import { ClockCircleOutlined, PlayCircleOutlined, StopOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { useAuth } from '@/auth/useAuth';
import { DateText, ErrorState, MoneyInput, MoneyText, PageHeader } from '@/components';
import CloseShiftModal from './CloseShiftModal';
import { useCloseShift, useCurrentShift, useOpenShift, type Shift } from './shiftApi';

/**
 * Smena sahifasi (/pos/shift, T-30).
 * 4 holat: yuklanmoqda, smena yo'q (ochish), xato, ochiq smena.
 */
export default function ShiftPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const currentQuery = useCurrentShift();
  const openShift = useOpenShift();
  const closeShift = useCloseShift();

  const [openingCash, setOpeningCash] = useState(0);
  const [closeOpen, setCloseOpen] = useState(false);
  const [lastClosed, setLastClosed] = useState<Shift | null>(null);

  const handleOpen = async () => {
    setLastClosed(null);
    await openShift.mutateAsync({
      openingCash,
      cashierName: user?.fullName ?? 'Kassir',
      // Hozirgi skeletda `Me.branchId` yo'q — T-11 va BranchProvider (T-36) dan keyin `useBranch()` dan olinadi
      branchId: 1,
    });
    setOpeningCash(0);
  };

  const handleClose = async (values: { closingCash: number; note?: string }) => {
    const shift = currentQuery.data;
    if (!shift) throw new Error('Ochiq smena topilmadi');
    const closed = await closeShift.mutateAsync({ id: shift.id, ...values });
    setLastClosed(closed);
    return closed;
  };

  const shift = currentQuery.data ?? null;

  return (
    <div style={{ maxWidth: 640, marginInline: 'auto', width: '100%' }}>
      <PageHeader
        title="Kassa smenasi"
        description="Sotuv, naqd qaytarish va qarz to'lovlari faqat ochiq smenada bajariladi"
        extra={
          shift && (
            <Button type="primary" onClick={() => navigate('/pos')}>
              Kassaga o'tish
            </Button>
          )
        }
      />

      {currentQuery.isLoading ? (
        <Card>
          <Skeleton active paragraph={{ rows: 4 }} />
        </Card>
      ) : currentQuery.isError ? (
        <ErrorState
          message="Smena ma'lumotini yuklab bo'lmadi."
          onRetry={() => {
            void currentQuery.refetch();
          }}
        />
      ) : shift ? (
        <Card
          title={
            <span>
              <ClockCircleOutlined style={{ marginInlineEnd: 8 }} />
              Ochiq smena
            </span>
          }
          extra={<Tag color="success">Ochiq</Tag>}
        >
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Filial">{shift.branch.name}</Descriptions.Item>
            <Descriptions.Item label="Kassir">{shift.cashier.fullName}</Descriptions.Item>
            <Descriptions.Item label="Ochilgan vaqt">
              <DateText value={shift.openedAt} withTime />
            </Descriptions.Item>
            <Descriptions.Item label="Boshlang'ich naqd">
              <MoneyText amount={shift.openingCash} bold />
            </Descriptions.Item>
          </Descriptions>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
            <Button type="primary" onClick={() => navigate('/pos')}>
              Kassaga qaytish
            </Button>
            <Button danger icon={<StopOutlined />} onClick={() => setCloseOpen(true)}>
              Smenani yopish
            </Button>
          </div>
        </Card>
      ) : (
        <Card title="Smenani ochish">
          <Typography.Paragraph type="secondary">
            Hozir sizda ochiq smena yo'q. Ishni boshlashdan oldin kassadagi boshlang'ich naqd pulni
            kiriting.
          </Typography.Paragraph>

          {lastClosed && (
            <Alert
              type={(lastClosed.difference ?? 0) < 0 ? 'error' : (lastClosed.difference ?? 0) > 0 ? 'warning' : 'success'}
              showIcon
              style={{ marginBottom: 16 }}
              title="Oxirgi smena yopildi"
              description={
                <span>
                  Kutilgan: <MoneyText amount={lastClosed.expectedCash ?? 0} bold /> · Sanalgan:{' '}
                  <MoneyText amount={lastClosed.closingCash ?? 0} bold /> · Farq:{' '}
                  <MoneyText amount={lastClosed.difference ?? 0} bold colorize />
                </span>
              }
            />
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <Typography.Text strong>Boshlang'ich naqd</Typography.Text>
              <MoneyInput
                value={openingCash}
                onChange={(v) => setOpeningCash(v ?? 0)}
                style={{ marginTop: 6 }}
              />
            </div>
            <Button
              type="primary"
              size="large"
              icon={<PlayCircleOutlined />}
              loading={openShift.isPending}
              onClick={() => {
                void handleOpen();
              }}
              block
            >
              Smenani ochish
            </Button>
          </div>
        </Card>
      )}

      <CloseShiftModal
        key={closeOpen ? 'open' : 'closed'}
        shift={shift}
        open={closeOpen}
        submitting={closeShift.isPending}
        onCancel={() => setCloseOpen(false)}
        onSubmit={handleClose}
      />
    </div>
  );
}
