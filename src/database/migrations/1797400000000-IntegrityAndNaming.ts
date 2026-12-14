import { MigrationInterface, QueryRunner } from 'typeorm';

export class IntegrityAndNaming1797400000000 implements MigrationInterface {
  name = 'IntegrityAndNaming1797400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
    await queryRunner.query(`
      UPDATE "medical_records" AS record
      SET "pet_id" = appointment."pet_id",
          "vet_id" = appointment."vet_id",
          "visit_date" = appointment."appointment_date"
      FROM "appointments" AS appointment
      WHERE record."appointment_id" = appointment."appointment_id"
    `);
    await queryRunner.query(`ALTER TABLE "medical_records" ADD "deleted_at" TIMESTAMP`);
    await queryRunner.query(`ALTER TABLE "payments" ADD "deleted_at" TIMESTAMP`);
    await queryRunner.query(`ALTER TABLE "vacinations" RENAME TO "vaccinations"`);
    await queryRunner.query(`ALTER TABLE "vaccinations" RENAME COLUMN "vacination_id" TO "vaccination_id"`);
    await queryRunner.query(`ALTER TABLE "vaccinations" RENAME COLUMN "vacine_name" TO "vaccine_name"`);
    await queryRunner.query(`ALTER TABLE "vaccinations" ADD "deleted_at" TIMESTAMP`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_appointments_vet_date" ON "appointments" ("vet_id", "appointment_date")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_appointments_vet_date"`);
    await queryRunner.query(`ALTER TABLE "vaccinations" DROP COLUMN "deleted_at"`);
    await queryRunner.query(`ALTER TABLE "vaccinations" RENAME COLUMN "vaccine_name" TO "vacine_name"`);
    await queryRunner.query(`ALTER TABLE "vaccinations" RENAME COLUMN "vaccination_id" TO "vacination_id"`);
    await queryRunner.query(`ALTER TABLE "vaccinations" RENAME TO "vacinations"`);
    await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "deleted_at"`);
    await queryRunner.query(`ALTER TABLE "medical_records" DROP COLUMN "deleted_at"`);
  }
}