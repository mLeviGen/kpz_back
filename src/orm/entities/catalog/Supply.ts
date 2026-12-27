import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';

import { RawMaterial } from './RawMaterial';
import { Supplier } from './Supplier';

@Entity('supply')
@Unique('UQ_supply_supplier_material', ['supplierId', 'rawMaterialId'])
@Check('CK_supply_cost', '"cost_numeric" >= 0')
@Check('CK_supply_lead_time', '"lead_time_days" >= 0')
export class Supply {
  @PrimaryGeneratedColumn('identity', { type: 'bigint', generatedIdentity: 'ALWAYS' })
  id!: string;

  @Column({ type: 'integer' })
  supplierId!: number;

  @Column({ type: 'integer' })
  rawMaterialId!: number;

  @ManyToOne(() => Supplier, (supplier) => supplier.supplies, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'supplier_id' })
  supplier!: Supplier;

  @ManyToOne(() => RawMaterial, (material) => material.supplies, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'raw_material_id' })
  rawMaterial!: RawMaterial;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  costNumeric!: string;

  @Column({ type: 'integer', nullable: true })
  leadTimeDays!: number | null;
}
