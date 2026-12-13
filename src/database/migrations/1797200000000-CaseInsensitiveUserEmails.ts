import { MigrationInterface, QueryRunner } from 'typeorm';

export class CaseInsensitiveUserEmails1797200000000
  implements MigrationInterface
{
  name = 'CaseInsensitiveUserEmails1797200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const duplicates: Array<{ email: string }> = await queryRunner.query(
      'SELECT lower("email") AS email FROM "users" GROUP BY lower("email") HAVING count(*) > 1',
    );
    if (duplicates.length > 0) {
      throw new Error(
        'Cannot normalize user emails: duplicate addresses exist when compared case-insensitively',
      );
    }

    await queryRunner.query('UPDATE "users" SET "email" = lower("email")');
    await queryRunner.query(
      'CREATE UNIQUE INDEX "IDX_users_email_lower" ON "users" (lower("email"))',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX "IDX_users_email_lower"');
  }
}
