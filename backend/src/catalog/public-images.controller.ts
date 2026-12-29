import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Res,
  StreamableFile,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Public } from '../common/decorators/public.decorator.js';
import { isValidImageKey } from '../media/image-type.js';
import { readProductImage } from '../media/image-store.js';

const CONTENT_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

/**
 * T-44: ochiq rasm manbasi — docs/api.md, `GET /api/public/images/:key`.
 * Token kerak emas (vitrina xaridori ham ko'radi), lekin kalit qat'iy tekshiriladi.
 */
@ApiTags('Ochiq API — rasmlar')
@Controller('public/images')
export class PublicImagesController {
  private readonly uploadDir: string;

  constructor(config: ConfigService) {
    this.uploadDir = config.get<string>('UPLOAD_DIR', './uploads');
  }

  @Get(':key')
  @Public()
  @ApiOperation({ summary: 'Tovar rasmini olish (ochiq)' })
  @ApiParam({ name: 'key', example: '3f2a...-....png' })
  @ApiResponse({ status: 200, description: 'Rasm baytlari' })
  @ApiResponse({ status: 404, description: 'Rasm topilmadi' })
  async getImage(
    @Param('key') key: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const bytes = isValidImageKey(key) ? await readProductImage(this.uploadDir, key) : null;
    if (!bytes) {
      throw new NotFoundException({ statusCode: 404, code: 'NOT_FOUND', message: 'Rasm topilmadi' });
    }
    const ext = key.split('.').pop() ?? '';
    res.set({
      'Content-Type': CONTENT_TYPES[ext] ?? 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=86400',
    });
    return new StreamableFile(bytes);
  }
}
