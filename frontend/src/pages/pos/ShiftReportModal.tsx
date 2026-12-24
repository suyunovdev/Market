import { Button, Descriptions, Divider, Modal, Typography } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';
import { DateText, MoneyText } from '@/components';
import { printShiftReport, type ShiftReport } from '@/features/receipt/shiftReportHtml';

interface ShiftReportModalProps {
  report: ShiftReport | null;
  open: boolean;
  receiptWidth?: 58 | 80;
  onClose: () => void;
}

/** Smena hisoboti oynasi (X-hisobot, T-64). */
export default function ShiftReportModal({
  report,
  open,
  receiptWidth = 80,
  onClose,
}: ShiftReportModalProps) {
  return (
    <Modal
      open={open && report !== null}
      title={report ? `Smena hisoboti #${report.shift.id}` : 'Smena hisoboti'}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          Yopish
        </Button>,
        <Button
          key="print"
          type="primary"
          icon={<PrinterOutlined />}
          disabled={!report}
          onClick={() => {
            if (report) printShiftReport(report, receiptWidth);
          }}
        >
          Chop etish (X-hisobot)
        </Button>,
      ]}
      destroyOnHidden
    >
      {report && (
        <div>
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Filial">{report.shift.branch.name}</Descriptions.Item>
            <Descriptions.Item label="Kassir">{report.shift.cashier.fullName}</Descriptions.Item>
            <Descriptions.Item label="Ochilgan vaqt">
              <DateText value={report.shift.openedAt} withTime />
            </Descriptions.Item>
            <Descriptions.Item label="Boshlang'ich naqd">
              <MoneyText amount={report.shift.openingCash} bold />
            </Descriptions.Item>
          </Descriptions>

          <Divider style={{ margin: '12px 0' }} />

          <Descriptions column={1} size="small" title={`Sotuvlar (${report.sales.count} ta)`}>
            <Descriptions.Item label="Naqd">
              <MoneyText amount={report.sales.cash} />
            </Descriptions.Item>
            <Descriptions.Item label="Karta">
              <MoneyText amount={report.sales.card} />
            </Descriptions.Item>
            <Descriptions.Item label="O'tkazma">
              <MoneyText amount={report.sales.transfer} />
            </Descriptions.Item>
            <Descriptions.Item label="Qarzga">
              <MoneyText amount={report.sales.debt} />
            </Descriptions.Item>
            <Descriptions.Item label="Chegirmalar">
              <MoneyText amount={report.sales.discounts} />
            </Descriptions.Item>
            <Descriptions.Item label="Jami sotuv">
              <MoneyText amount={report.sales.total} bold />
            </Descriptions.Item>
          </Descriptions>

          <Divider style={{ margin: '12px 0' }} />

          <Descriptions column={1} size="small" title="Kassa harakatlari (naqd)">
            <Descriptions.Item label={`Qaytarishlar (${report.returns.count} ta, naqd)`}>
              <MoneyText amount={-report.returns.cash} colorize />
            </Descriptions.Item>
            <Descriptions.Item label="Qarz to'lovlari (naqd)">
              <MoneyText amount={report.customerPayments.cash} colorize />
            </Descriptions.Item>
            <Descriptions.Item label="Naqd xarajatlar">
              <MoneyText amount={-report.expensesCash} colorize />
            </Descriptions.Item>
            <Descriptions.Item label="Yetkazib beruvchiga (naqd)">
              <MoneyText amount={-report.supplierPaymentsCash} colorize />
            </Descriptions.Item>
          </Descriptions>

          <Divider style={{ margin: '12px 0' }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Typography.Text strong>KUTILGAN NAQD</Typography.Text>
            <Typography.Text strong style={{ fontSize: 22 }}>
              <MoneyText amount={report.expectedCash} />
            </Typography.Text>
          </div>
        </div>
      )}
    </Modal>
  );
}
