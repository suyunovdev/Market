import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator.js';
import { ApiPaginatedResponse } from '../common/dto/pagination.dto.js';
import { PublicService } from './public.service.js';
import {
  PublicCategoryDto,
  PublicProductDto,
  PublicProductQueryDto,
  PublicStoreDto,
} from './public.dto.js';

/**
 * Vitrina — ochiq (tokensiz) API, docs/api.md 4.12 (T-58).
 * `@Public()` — JwtAuthGuard bu yo'llarda token so'ramaydi.
 */
@ApiTags('Vitrina — ochiq')
@Public()
@Controller('public')
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get('stores/:slug')
  @ApiOperation({ summary: "Do'konning ochiq ma'lumoti (slug bo'yicha)" })
  @ApiResponse({ status: 200, type: PublicStoreDto })
  @ApiResponse({ status: 404, description: "NOT_FOUND — do'kon yo'q yoki bloklangan" })
  getStore(@Param('slug') slug: string) {
    return this.publicService.getStore(slug);
  }

  @Get('stores/:slug/categories')
  @ApiOperation({ summary: 'Vitrinadagi toifalar' })
  @ApiResponse({ status: 200, type: PublicCategoryDto, isArray: true })
  @ApiResponse({ status: 404, description: 'NOT_FOUND' })
  listCategories(@Param('slug') slug: string) {
    return this.publicService.listCategories(slug);
  }

  @Get('stores/:slug/products')
  @ApiOperation({ summary: "Vitrinadagi tovarlar: faqat faol, showOnline, inStock ko'rinishida" })
  @ApiPaginatedResponse(PublicProductDto)
  @ApiResponse({ status: 404, description: 'NOT_FOUND' })
  listProducts(@Param('slug') slug: string, @Query() query: PublicProductQueryDto) {
    return this.publicService.listProducts(slug, query);
  }
}
