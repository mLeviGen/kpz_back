import { RawMaterial } from 'orm/entities/catalog/RawMaterial';

import { CatalogService } from './CatalogService';

export class RawMaterialService extends CatalogService<RawMaterial> {
  constructor() {
    super(RawMaterial, 'Raw material');
  }
}
