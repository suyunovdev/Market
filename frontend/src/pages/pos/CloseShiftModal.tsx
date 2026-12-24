import { useState } from 'react';
import { Collapse, Descriptions, Divider, Input, InputNumber, Modal, Tag, Typography } from 'antd';
import { MoneyInput, MoneyText } from '@/components';
import { formatMoney } from '@/lib/format';
import type { Shift } from './shiftApi';
import { DENOMINATIONS, countCashTotal, type DenominationCounts } from './shiftCash';

interface CloseShiftModalProps {
  shift: Shift | null;
  open: boolean;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (values: { closingCash: number; note?: string }) => Promise<Shift>;
}

/** Smenani yopish oynasi (T-30): sanalgan naqd, kupyura yordamchisi va natija. */
export default function CloseShiftModal({
  shift,
  open,
  submitting,
  onCancel,
  onSubmit,
}: CloseShiftModalProps) {
  const [closingCash, setClosingCash] = useState<number>(shift?.openingCash ?? 0);
  const [counts, setCounts] = useState<DenominationCounts>({});
  const [note, setNote] = useState('');
  const [result, setResult] = useState<Shift | null>(null);

  const handleClose = () => {
    setCounts({});
    setNote('');
    setResult(null);
    onCancel();
  };

  const updateCount = (nominal: (typeof DENOMINATIONS)[number], value: number | null) => {
    const next: DenominationCounts = { ...counts, [nominal]: value ?? 0 };
    setCounts(next);
    setClosingCash(countCashTotal(next));
  };

  const submit = async () => {
    const closed = await onSubmit({ closingCash, note: note.trim() || undefined });
    setResult(closed);
  };

  const diff = result?.difference ?? 0;
  const diffColor = diff < 0 ? 'error' : diff > 0 ? 'warning' : 'success';
  const diffLabel = diff < 0 ? 'Kamomad' : diff > 0 ? 'Ortiqcha' : 'Mos';

  return (
    <Modal
      open={open}
      title={result ? 'Smena yopildi' : 'Smenani yopish'}
      onCancel={handleClose}
      onOk={result ? handleClose : submit}
      okText={result ? 'Yopish' : 'Smenani yopish'}
      cancelText="Bekor qilish"
      cancelButtonProps={{ style: result ? { display: 'none' } : undefined }}
      okButtonProps={{ loading: submitting, danger: !result }}
      destroyOnHidden
    >
      {result ? (
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="Kutilgan naqd">
            <MoneyText amount={result.expectedCash ?? 0} bold />
          </Descriptions.Item>
          <Descriptions.Item label="Sanalgan naqd">
            <MoneyText amount={result.closingCash ?? 0} bold />
          </Descriptions.Item>
          <Descriptions.Item label="Farq">
            <Tag color={diffColor} style={{ marginInlineEnd: 8 }}>
              {diffLabel}
            </Tag>
            <MoneyText amount={diff} bold colorize />
          </Descriptions.Item>
        </Descriptions>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <Typography.Text strong>Kassada sanalgan naqd</Typography.Text>
            <MoneyInput
              value={closingCash}
              onChange={(v) => setClosingCash(v ?? 0)}
              style={{ marginTop: 6 }}
            />
          </div>

          <Collapse
            size="small"
            items={[
              {
                key: 'denominations',
                label: 'Kupyuralar bo\'yicha hisoblash (ixtiyoriy)',
                children: (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {DENOMINATIONS.map((nominal) => (
                      <div
                        key={nominal}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
                      >
                        <Typography.Text style={{ minWidth: 100 }}>{formatMoney(nominal)}</Typography.Text>
                        <InputNumber
                          min={0}
                          precision={0}
                          value={counts[nominal] ?? null}
                          placeholder="0"
                          aria-label={`${nominal} so'm soni`}
                          onChange={(v) => updateCount(nominal, v === null ? null : Number(v))}
                          style={{ width: 88 }}
                        />
                        <Typography.Text type="secondary" style={{ minWidth: 96, textAlign: 'right' }}>
                          {formatMoney(nominal * (counts[nominal] ?? 0))}
                        </Typography.Text>
                      </div>
                    ))}
                    <Divider style={{ margin: '4px 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography.Text strong>Jami kupyuralar:</Typography.Text>
                      <MoneyText amount={countCashTotal(counts)} bold />
                    </div>
                  </div>
                ),
              },
            ]}
          />

          <div>
            <Typography.Text type="secondary">Izoh (ixtiyoriy)</Typography.Text>
            <Input.TextArea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Masalan: smena oxirida inkassatsiya"
              style={{ marginTop: 4 }}
            />
          </div>
        </div>
      )}
    </Modal>
  );
}
