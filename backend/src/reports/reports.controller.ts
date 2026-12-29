import { Controller, Get, Query, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Role } from '../generated/prisma/client.js';
import { CurrentUser, Roles } from '../common/decorators/index.js';
import {
  BranchFilterQueryDto,
  DateRangeBranchQueryDto,
  DebtorRowDto,
  DebtorsQueryDto,
  LowStockQueryDto,
  LowStockRowDto,
  ProfitReportDto,
  ReportSummaryDto,
  SalesDailyQueryDto,
  SalesDailyRowDto,
  StockValueDto,
  SummaryQueryDto,
  TopProductRowDto,
  TopProductsQueryDto,
} from './dto/index.js';
import { XLSX_CONTENT_TYPE, type ExcelFileResult } from './reports.excel.js';
import { ReportsService } from './reports.service.js';
import type { ReportUserContext } from './reports.types.js';

function sendExcel(res: Response, file: ExcelFileResult): void {
  res.setHeader('Content-Type', XLSX_CONTENT_TYPE);
  res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);
  res.send(file.buffer);
}

@ApiTags('Reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('summary')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'Kunlik qisqa hisobot (grossProfit — faqat OWNER)' })
  @ApiResponse({ status: 200, type: ReportSummaryDto })
  async getSummary(
    @CurrentUser() user: ReportUserContext,
    @Query() query: SummaryQueryDto,
  ): Promise<ReportSummaryDto> {
    return this.reportsService.getSummary(user, query.date, query.branchId);
  }

  @Get('sales-daily')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'Kunlik savdo hisoboti (format=xlsx — savdo_{from}_{to}.xlsx)' })
  @ApiResponse({ status: 200, type: [SalesDailyRowDto] })
  async getSalesDaily(
    @CurrentUser() user: ReportUserContext,
    @Query() query: SalesDailyQueryDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SalesDailyRowDto[] | void> {
    if (query.format === 'xlsx') {
      const file = await this.reportsService.exportSalesDailyExcel(
        user,
        query.from,
        query.to,
        query.branchId,
      );
      sendExcel(res, file);
      return;
    }
    return this.reportsService.getSalesDaily(user, query.from, query.to, query.branchId);
  }

  @Get('top-products')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'Top tovarlar (profit — faqat OWNER; format=xlsx)' })
  @ApiResponse({ status: 200, type: [TopProductRowDto] })
  async getTopProducts(
    @CurrentUser() user: ReportUserContext,
    @Query() query: TopProductsQueryDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<TopProductRowDto[] | void> {
    const options = {
      branchId: query.branchId,
      limit: query.limit,
      sort: query.sort,
    };
    if (query.format === 'xlsx') {
      const file = await this.reportsService.exportTopProductsExcel(
        user,
        query.from,
        query.to,
        options,
      );
      sendExcel(res, file);
      return;
    }
    return this.reportsService.getTopProducts(user, query.from, query.to, options);
  }

  @Get('profit')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Foyda hisoboti (faqat OWNER)' })
  @ApiResponse({ status: 200, type: ProfitReportDto })
  @ApiResponse({ status: 403, description: 'Faqat OWNER ko\'ra oladi' })
  async getProfit(
    @CurrentUser() user: ReportUserContext,
    @Query() query: DateRangeBranchQueryDto,
  ): Promise<ProfitReportDto> {
    return this.reportsService.getProfit(user, query.from, query.to, query.branchId);
  }

  @Get('low-stock')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'Kam qolgan tovarlar (format=xlsx — kam-qolgan_{sana}.xlsx)' })
  @ApiResponse({ status: 200, type: [LowStockRowDto] })
  async getLowStock(
    @CurrentUser() user: ReportUserContext,
    @Query() query: LowStockQueryDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LowStockRowDto[] | void> {
    if (query.format === 'xlsx') {
      const file = await this.reportsService.exportLowStockExcel(user, query.branchId);
      sendExcel(res, file);
      return;
    }
    return this.reportsService.getLowStock(user, query.branchId);
  }

  @Get('stock-value')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Tovar qoldig\'i qiymati (faqat OWNER)' })
  @ApiResponse({ status: 200, type: StockValueDto })
  @ApiResponse({ status: 403, description: 'Faqat OWNER ko\'ra oladi' })
  async getStockValue(
    @CurrentUser() user: ReportUserContext,
    @Query() query: BranchFilterQueryDto,
  ): Promise<StockValueDto> {
    return this.reportsService.getStockValue(user, query.branchId);
  }

  @Get('debtors')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'Qarzdor mijozlar (format=xlsx — qarzdorlar_{sana}.xlsx)' })
  @ApiResponse({ status: 200, type: [DebtorRowDto] })
  async getDebtors(
    @CurrentUser() user: ReportUserContext,
    @Query() query: DebtorsQueryDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<DebtorRowDto[] | void> {
    if (query.format === 'xlsx') {
      const file = await this.reportsService.exportDebtorsExcel(user);
      sendExcel(res, file);
      return;
    }
    return this.reportsService.getDebtors(user);
  }
}
