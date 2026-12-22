import { Module } from '@nestjs/common';
import { CatalogService } from './catalog.service.js';
import { CategoriesController } from './categories.controller.js';
import { ProductsController } from './products.controller.js';
import { ImportController } from './import.controller.js';
import { PublicImagesController } from './public-images.controller.js';

/** Katalog: toifalar va tovarlar (T-14, T-44). */
@Module({
  controllers: [
    CategoriesController,
    ProductsController,
    ImportController,
    PublicImagesController,
  ],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
