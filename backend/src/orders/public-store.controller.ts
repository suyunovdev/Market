import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/public.decorator.js';
import { ApiPaginatedResponse } from '../common/dto/pagination.dto.js';
import {
  PublicCategoryDto,
  PublicProductDto,
  PublicProductQueryDto,
  PublicStoreDto,
} from './dto/index.js';
import { StorefrontService } from './storefront.service.js';

/**
 * T-58: vitrina ochiq API — docs/api.md 4.12.
 * Token kerak emas (`@Public()`), lekin do'kon bloklangan yoki yo'q bo'lsa — 404.
 */
@ApiTags('Ochiq API — vitrina')
@Public()
@Controller('public/stores')
export class PublicStoreController {
  constructor(private readonly storefrontService: StorefrontService) {}

  @Get(':slug')
  @ApiOperation({ summary: "Do'kon vitrinasi ma'lumoti (ochiq)" })
  @ApiParam({ name: 'slug', example: 'baraka' })
  @ApiResponse({ status: 200, type: PublicStoreDto })
  @ApiResponse({ status: 404, description: "Do'kon yo'q yoki bloklangan" })
  getStore(@Param('slug') slug: string) {
    return this.storefrontService.getStore(slug);
  }

  @Get(':slug/categories')
  @ApiOperation({ summary: 'Vitrinadagi tovari bor toifalar' })
  @ApiResponse({ status: 200, type: [PublicCategoryDto] })
  @ApiResponse({ status: 404, description: "Do'kon yo'q yoki bloklangan" })
  listCategories(@Param('slug') slug: string) {
    return this.storefrontService.listCategories(slug);
  }

  @Get(':slug/products')
  @ApiOperation({ summary: "Vitrina tovarlari (faqat faol va showOnline)" })
  @ApiPaginatedResponse(PublicProductDto)
  @ApiResponse({ status: 404, description: "Do'kon yo'q yoki bloklangan" })
  listProducts(@Param('slug') slug: string, @Query() query: PublicProductQueryDto) {
    return this.storefrontService.listProducts(slug, query);
  }
}
