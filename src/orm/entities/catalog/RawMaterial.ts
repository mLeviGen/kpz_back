import { Check, Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { Supply } from './Supply';

@Entity('raw_material')
@Check('CK_raw_material_shelf_life', '"shelf_life_days" > 0')
export class RawMaterial {
  @PrimaryGeneratedColumn('identity', { generatedIdentity: 'ALWAYS' })
  id!: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  name!: string;

  @Column({ type: 'varchar', length: 10 })
  unit!: string;

  @Column({ type: 'integer', nullable: true })
  shelfLifeDays!: number | null;

  @Column({ type: 'boolean', default: false })
  allergenFlag!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => Supply, (supply) => supply.rawMaterial)
  supplies!: Supply[];
}
