import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSupplyCatalog1797192463493 implements MigrationInterface {
  name = 'CreateSupplyCatalog1797192463493';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "supplier" (
                "id" integer GENERATED ALWAYS AS IDENTITY NOT NULL,
                "name" character varying(100) NOT NULL,
                "phone" character varying(32),
                "email" character varying(128),
                "address" text,
                "rating" integer,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "changed_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_05290e39dd1ef4fbbcfe329f7bd" UNIQUE ("name"),
                CONSTRAINT "CK_supplier_email" CHECK (
                    email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+[.][A-Za-z]{2,}$'
                ),
                CONSTRAINT "CK_supplier_phone" CHECK (
                    length(regexp_replace(phone, '[^0-9]', '', 'g')) >= 10
                ),
                CONSTRAINT "CK_supplier_rating" CHECK (
                    "rating" BETWEEN 1 AND 5
                ),
                CONSTRAINT "PK_2bc0d2cab6276144d2ff98a2828" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "supply" (
                "id" bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
                "supplier_id" integer NOT NULL,
                "raw_material_id" integer NOT NULL,
                "cost_numeric" numeric(10, 2) NOT NULL,
                "lead_time_days" integer,
                CONSTRAINT "UQ_supply_supplier_material" UNIQUE ("supplier_id", "raw_material_id"),
                CONSTRAINT "CK_supply_lead_time" CHECK ("lead_time_days" >= 0),
                CONSTRAINT "CK_supply_cost" CHECK ("cost_numeric" >= 0),
                CONSTRAINT "PK_11dcdc2def0eb6d10ed3ae0180d" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "raw_material" (
                "id" integer GENERATED ALWAYS AS IDENTITY NOT NULL,
                "name" character varying(100) NOT NULL,
                "unit" character varying(10) NOT NULL,
                "shelf_life_days" integer,
                "allergen_flag" boolean NOT NULL DEFAULT false,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_a280e6bf273bfae9a726ca9703a" UNIQUE ("name"),
                CONSTRAINT "CK_raw_material_shelf_life" CHECK ("shelf_life_days" > 0),
                CONSTRAINT "PK_78620c6a699438f30545519c86b" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "supply"
            ADD CONSTRAINT "FK_250dd02bf091894e0e0e59ab714" FOREIGN KEY ("supplier_id") REFERENCES "supplier"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "supply"
            ADD CONSTRAINT "FK_e4234f38e61befc7aa5c14c3ce3" FOREIGN KEY ("raw_material_id") REFERENCES "raw_material"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "supply" DROP CONSTRAINT "FK_e4234f38e61befc7aa5c14c3ce3"
        `);
    await queryRunner.query(`
            ALTER TABLE "supply" DROP CONSTRAINT "FK_250dd02bf091894e0e0e59ab714"
        `);
    await queryRunner.query(`
            DROP TABLE "raw_material"
        `);
    await queryRunner.query(`
            DROP TABLE "supply"
        `);
    await queryRunner.query(`
            DROP TABLE "supplier"
        `);
  }
}
