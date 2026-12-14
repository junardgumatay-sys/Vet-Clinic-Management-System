import { MigrationInterface, QueryRunner } from 'typeorm';

export class CanonicalUserRoles1797300000000 implements MigrationInterface {
  name = 'CanonicalUserRoles1797300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "users"
      SET "role" = CASE upper("role")
        WHEN 'ADMIN' THEN 'Admin'
        WHEN 'VETERINARIAN' THEN 'Veterinarian'
        WHEN 'VET' THEN 'Veterinarian'
        WHEN 'RECEPTIONIST' THEN 'Receptionist'
        WHEN 'OWNER' THEN 'Owner'
        ELSE "role"
      END
    `);

    const invalidRoles: Array<{ role: string }> = await queryRunner.query(
      `SELECT DISTINCT "role" FROM "users" WHERE "role" NOT IN ('Admin', 'Veterinarian', 'Receptionist', 'Owner')`,
    );
    if (invalidRoles.length > 0) {
      throw new Error('Cannot constrain user roles: unsupported role values exist');
    }

    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "CHK_users_role" CHECK ("role" IN ('Admin', 'Veterinarian', 'Receptionist', 'Owner'))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "CHK_users_role"`,
    );
  }
}