import { Supplier } from 'orm/entities/catalog/Supplier';

import { CatalogService } from './CatalogService';

export class SupplierService extends CatalogService<Supplier> {
  constructor() {
    super(Supplier, 'Supplier');
  }
}
