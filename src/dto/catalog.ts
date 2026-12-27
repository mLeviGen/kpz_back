import { RawMaterial } from 'orm/entities/catalog/RawMaterial';
import { Supplier } from 'orm/entities/catalog/Supplier';
import { Supply } from 'orm/entities/catalog/Supply';

export class SupplierResponseDTO {
  readonly id: number;
  readonly name: string;
  readonly phone: string | null;
  readonly email: string | null;
  readonly address: string | null;
  readonly rating: number | null;

  constructor(supplier: Supplier) {
    this.id = supplier.id;
    this.name = supplier.name;
    this.phone = supplier.phone;
    this.email = supplier.email;
    this.address = supplier.address;
    this.rating = supplier.rating;
  }
}

export class RawMaterialResponseDTO {
  readonly id: number;
  readonly name: string;
  readonly unit: string;
  readonly shelfLifeDays: number | null;
  readonly allergenFlag: boolean;

  constructor(material: RawMaterial) {
    this.id = material.id;
    this.name = material.name;
    this.unit = material.unit;
    this.shelfLifeDays = material.shelfLifeDays;
    this.allergenFlag = material.allergenFlag;
  }
}

export class SupplyResponseDTO {
  readonly id: string;
  readonly costNumeric: string;
  readonly leadTimeDays: number | null;
  readonly supplier: SupplierResponseDTO;
  readonly rawMaterial: RawMaterialResponseDTO;

  constructor(supply: Supply) {
    this.id = supply.id;
    this.costNumeric = supply.costNumeric;
    this.leadTimeDays = supply.leadTimeDays;
    this.supplier = new SupplierResponseDTO(supply.supplier);
    this.rawMaterial = new RawMaterialResponseDTO(supply.rawMaterial);
  }
}
