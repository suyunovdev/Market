import {
  Controller,
  HttpException,
  HttpStatus,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { CatalogService, type ImportSummary } from './catalog.service.js';

/** Yuklangan fayl haqida bizga kerak bo'lgan qism (multer `memoryStorage` beradi). */
interface UploadedXlsx {
  buffer: Buffer;
  size: number;
  originalname: string;
}

/** `.xlsx` — bu ZIP arxiv, shuning uchun fayl "PK" baytlari bilan boshlanadi. */
function isZip(data: Buffer): boolean {
  return data.length >= 4 && data[0] === 0x50 && data[1] === 0x4b;
}

/** T-44: Excel'dan import — docs/api.md 4.5. */
@ApiTags('Katalog — import')
@Controller('products/import')
export class ImportController {
  constructor(private readonly catalogService: CatalogService) {}

  @Post()
  @Roles(Role.OWNER, Role.MANAGER)
  // Xotira (memory) saqlash — Nest'ning standart sozlamasi, fayl diskka yozilmaydi.
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: "Excel'dan tovarlarni import qilish (dryRun — faqat reja)" })
  @ApiQuery({ name: 'dryRun', required: false, type: Boolean })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
      required: ['file'],
    },
  })
  @ApiResponse({ status: 201, description: '{ created, updated, skipped, errors: [{ row, message }] }' })
  @ApiResponse({ status: 413, description: 'Fayl 2 MB dan katta (FILE_TOO_LARGE)' })
  @ApiResponse({ status: 415, description: 'Fayl .xlsx emas (FILE_TYPE_NOT_ALLOWED)' })
  importFile(
    @UploadedFile() file: UploadedXlsx | undefined,
    @Query('dryRun') dryRun?: string,
  ): Promise<ImportSummary> {
    if (!file) {
      throw new AppException(ErrorCode.VALIDATION_ERROR, HttpStatus.BAD_REQUEST, "Fayl yuborilmadi (file)");
    }
    if (!file.originalname.toLowerCase().endsWith('.xlsx') || !isZip(file.buffer)) {
      throw new AppException(
        ErrorCode.FILE_TYPE_NOT_ALLOWED,
        HttpStatus.UNSUPPORTED_MEDIA_TYPE,
        'Faqat .xlsx fayl yuklash mumkin',
      );
    }
    const isDryRun = dryRun !== 'false';
    if (!isDryRun) {
      // Haqiqiy yozish T-05 (baza jadvallari) dan keyin qo'shiladi.
      throw new HttpException(
        { statusCode: 501, code: ErrorCode.INTERNAL_ERROR, message: 'Haqiqiy import hali yozilmagan' },
        HttpStatus.NOT_IMPLEMENTED,
      );
    }
    return this.catalogService.previewImport(file.buffer);
  }
}
