import { ApiProperty } from '@nestjs/swagger';

export class ShiftReportShiftDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: { id: 1, name: 'Asosiy filial' } })
  branch!: { id: number; name: string };

  @ApiProperty({ example: { id: 3, fullName: 'Aliyev Jasur' } })
  cashier!: { id: number; fullName: string };

  @ApiProperty({ enum: ['OPEN', 'CLOSED'], example: 'OPEN' })
  status!: 'OPEN' | 'CLOSED';

  @ApiProperty({ example: '2027-01-21T04:00:00.000Z' })
  openedAt!: string;

  @ApiProperty({ example: 100000 })
  openingCash!: number;

  @ApiProperty({ type: String, nullable: true, example: null })
  closedAt!: string | null;

  @ApiProperty({ type: Number, nullable: true, example: 310000 })
  expectedCash!: number | null;

  @ApiProperty({ type: Number, nullable: true, example: null })
  closingCash!: number | null;

  @ApiProperty({ type: Number, nullable: true, example: null })
  difference!: number | null;

  @ApiProperty({ type: String, nullable: true, example: null })
  note!: string | null;
}

export class ShiftReportSalesDto {
  @ApiProperty({ example: 5 })
  count!: number;

  @ApiProperty({ example: 400000 })
  total!: number;

  @ApiProperty({ example: 250000 })
  cash!: number;

  @ApiProperty({ example: 100000 })
  card!: number;

  @ApiProperty({ example: 20000 })
  transfer!: number;

  @ApiProperty({ example: 30000 })
  debt!: number;

  @ApiProperty({ example: 5000 })
  discounts!: number;
}

export class ShiftReportReturnsDto {
  @ApiProperty({ example: 1 })
  count!: number;

  @ApiProperty({ example: 20000 })
  cash!: number;

  @ApiProperty({ example: 0 })
  card!: number;

  @ApiProperty({ example: 0 })
  transfer!: number;

  @ApiProperty({ example: 0 })
  debt!: number;
}

export class ShiftReportCustomerPaymentsDto {
  @ApiProperty({ example: 50000 })
  cash!: number;

  @ApiProperty({ example: 0 })
  card!: number;

  @ApiProperty({ example: 0 })
  transfer!: number;
}

export class ShiftReportDto {
  @ApiProperty({ type: ShiftReportShiftDto })
  shift!: ShiftReportShiftDto;

  @ApiProperty({ type: ShiftReportSalesDto })
  sales!: ShiftReportSalesDto;

  @ApiProperty({ type: ShiftReportReturnsDto })
  returns!: ShiftReportReturnsDto;

  @ApiProperty({ type: ShiftReportCustomerPaymentsDto })
  customerPayments!: ShiftReportCustomerPaymentsDto;

  @ApiProperty({ example: 30000 })
  expensesCash!: number;

  @ApiProperty({ example: 40000 })
  supplierPaymentsCash!: number;

  @ApiProperty({ example: 310000 })
  expectedCash!: number;
}
