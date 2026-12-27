import { NextFunction, Request, RequestHandler, Response } from 'express';

import { parseCatalogId } from 'middleware/validation/catalog';
import { CatalogService } from 'services/CatalogService';

function handle(action: (req: Request, res: Response) => Promise<unknown>): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    action(req, res).catch(next);
  };
}

export function catalogController<Entity extends { id: string | number }>(
  service: CatalogService<Entity>,
  DTO: new (entity: Entity) => object,
  bigint: boolean,
) {
  const id = (req: Request) => parseCatalogId(req.params.id, bigint) as Entity['id'];
  return {
    list: handle(async (_req, res) => {
      const records = await service.findAll();
      res.customSuccess(
        200,
        'Records found',
        records.map((record) => new DTO(record)),
      );
    }),
    show: handle(async (req, res) => res.customSuccess(200, 'Record found', new DTO(await service.findOne(id(req))))),
    create: handle(async (req, res) =>
      res.customSuccess(201, 'Record created', new DTO(await service.create(req.body))),
    ),
    update: handle(async (req, res) =>
      res.customSuccess(200, 'Record updated', new DTO(await service.update(id(req), req.body))),
    ),
    delete: handle(async (req, res) => {
      await service.delete(id(req));
      res.status(204).end();
    }),
  };
}
