import { Body, Controller, Get, Patch, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator.js';
import { StoreService } from './store.service.js';
import { UpdateStoreDto } from './dto/store.dto.js';

/** Do'kon sozlamalari (T-17) — api.md 4.4 */
@ApiTags('Store')
@Controller('store')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  /** GET /api/store — barcha xodimlar o'qiy oladi */
  @Get()
  getStore() {
    return this.storeService.getSettings();
  }

  /** PATCH /api/store — faqat egasi o'zgartiradi */
  @Patch()
  @Roles('OWNER')
  update(@Body() dto: UpdateStoreDto) {
    return this.storeService.update(dto);
  }

  /** GET /api/store/slug-available?slug=... */
  @Get('slug-available')
  @Roles('OWNER')
  slugAvailable(@Query('slug') slug = '') {
    return this.storeService.isSlugAvailable(slug);
  }
}
