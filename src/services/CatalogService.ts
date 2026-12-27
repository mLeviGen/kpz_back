import { DeepPartial, EntityTarget, FindManyOptions, getRepository } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

import { CustomError } from 'utils/response/custom-error/CustomError';

export class CatalogService<Entity extends { id: string | number }> {
  constructor(
    private readonly entity: EntityTarget<Entity>,
    private readonly label: string,
    private readonly relations: string[] = [],
  ) {}

  private get repository() {
    return getRepository(this.entity);
  }

  findAll(): Promise<Entity[]> {
    const order = { id: 'ASC' } as FindManyOptions<Entity>['order'];
    return this.repository.find({ relations: this.relations, order });
  }

  async findOne(id: Entity['id']): Promise<Entity> {
    const entity = await this.repository.findOne(id, { relations: this.relations });
    if (!entity) throw this.notFound();
    return entity;
  }

  async create(input: DeepPartial<Entity>): Promise<Entity> {
    try {
      const repository = this.repository;
      const entity = await repository.save(input);
      return await this.findOne(entity.id);
    } catch (error) {
      this.handleSaveError(error);
    }
  }

  async update(id: Entity['id'], input: QueryDeepPartialEntity<Entity>): Promise<Entity> {
    try {
      const repository = this.repository;
      const result = await repository.update(id, input);
      if (result.affected === 0) throw this.notFound();
      return await this.findOne(id);
    } catch (error) {
      this.handleSaveError(error);
    }
  }

  async delete(id: Entity['id']): Promise<void> {
    const result = await this.repository.delete(id);
    if (result.affected === 0) throw this.notFound();
  }

  private notFound(): CustomError {
    return new CustomError(404, 'General', `${this.label} not found`);
  }

  private handleSaveError(error: { code?: string }): never {
    if (error.code === '23505') {
      throw new CustomError(409, 'General', `${this.label} already exists`);
    }
    if (error.code === '23503') {
      throw new CustomError(400, 'Validation', 'Supplier or raw material does not exist');
    }
    if (error.code === '23514') {
      throw new CustomError(400, 'Validation', 'Data does not satisfy the catalog constraints');
    }
    throw error;
  }
}
