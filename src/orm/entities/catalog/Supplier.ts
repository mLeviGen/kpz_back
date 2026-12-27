import { Check, Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

import { Supply } from './Supply';

@Entity('supplier')
@Check('CK_supplier_rating', '"rating" BETWEEN 1 AND 5')
@Check('CK_supplier_phone', "length(regexp_replace(phone, '[^0-9]', '', 'g')) >= 10")
@Check('CK_supplier_email', "email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+[.][A-Za-z]{2,}$'")
export class Supplier {
  @PrimaryGeneratedColumn('identity', { generatedIdentity: 'ALWAYS' })
  id!: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  name!: string;

  @Column({ type: 'varchar', length: 32, nullable: true })
  phone!: string | null;

  @Column({ type: 'varchar', length: 128, nullable: true })
  email!: string | null;

  @Column({ type: 'text', nullable: true })
  address!: string | null;

  @Column({ type: 'integer', nullable: true })
  rating!: number | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  changedAt!: Date;

  @OneToMany(() => Supply, (supply) => supply.supplier)
  supplies!: Supply[];
}
