import { Supply } from 'orm/entities/catalog/Supply';

import { CatalogService } from './CatalogService';

export class SupplyService extends CatalogService<Supply> {
  constructor() {
    super(Supply, 'Supply', ['supplier', 'rawMaterial']);
  }
}
