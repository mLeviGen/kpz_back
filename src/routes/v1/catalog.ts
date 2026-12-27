import { Router } from 'express';

import { catalogController } from 'controllers/catalog';
import { RawMaterialResponseDTO, SupplierResponseDTO, SupplyResponseDTO } from 'dto/catalog';
import { checkJwt } from 'middleware/checkJwt';
import { checkRole } from 'middleware/checkRole';
import { rawMaterialSchema, supplierSchema, supplySchema, validateBody } from 'middleware/validation/catalog';
import { CatalogService } from 'services/CatalogService';
import { RawMaterialService } from 'services/RawMaterialService';
import { SupplierService } from 'services/SupplierService';
import { SupplyService } from 'services/SupplyService';

function resourceRoutes<Entity extends { id: string | number }>(
  service: CatalogService<Entity>,
  DTO: new (entity: Entity) => object,
  schema: Parameters<typeof validateBody>[0],
  bigint = false,
) {
  const router = Router();
  const controller = catalogController(service, DTO, bigint);
  router.use(checkJwt, checkRole(['ADMINISTRATOR']));
  router.get('/', controller.list);
  router.get('/:id', controller.show);
  router.post('/', validateBody(schema, false), controller.create);
  router.put('/:id', validateBody(schema, false), controller.update);
  router.patch('/:id', validateBody(schema, true), controller.update);
  router.delete('/:id', controller.delete);
  return router;
}

export const suppliers = resourceRoutes(new SupplierService(), SupplierResponseDTO, supplierSchema);
export const rawMaterials = resourceRoutes(new RawMaterialService(), RawMaterialResponseDTO, rawMaterialSchema);
export const supplies = resourceRoutes(new SupplyService(), SupplyResponseDTO, supplySchema, true);
