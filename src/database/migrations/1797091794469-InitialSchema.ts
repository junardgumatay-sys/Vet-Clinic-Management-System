import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1797091794469 implements MigrationInterface {
    name = 'InitialSchema1797091794469'

    public async up(queryRunner: QueryRunner): Promise<void> {
            await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
        await queryRunner.query(`CREATE TABLE "species" ("species_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(50) NOT NULL, CONSTRAINT "UQ_1adf701cac3b2c0f8bacb54774b" UNIQUE ("name"), CONSTRAINT "PK_3f069b22ee055a73807c0fc1bea" PRIMARY KEY ("species_id"))`);
        await queryRunner.query(`CREATE TABLE "breeds" ("breed_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "species_id" uuid NOT NULL, "name" character varying(50) NOT NULL, CONSTRAINT "PK_8b5cb578fccd34e71fdf65ae3b9" PRIMARY KEY ("breed_id"))`);
        await queryRunner.query(`CREATE TABLE "users" ("user_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying(100) NOT NULL, "password_hash" character varying(255) NOT NULL, "role" character varying(20) NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "refresh_token_hash" character varying(255), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_96aac72f1574b88752e9fb00089" PRIMARY KEY ("user_id"))`);
        await queryRunner.query(`CREATE TABLE "admins" ("admin_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "first_name" character varying(50) NOT NULL, "last_name" character varying(50) NOT NULL, "phone_number" character varying(20) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_2b901dd818a2a6486994d915a68" UNIQUE ("user_id"), CONSTRAINT "REL_2b901dd818a2a6486994d915a6" UNIQUE ("user_id"), CONSTRAINT "PK_88070d08be64522fc84fdefef85" PRIMARY KEY ("admin_id"))`);
        await queryRunner.query(`CREATE TABLE "owners" ("owner_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "first_name" character varying(50) NOT NULL, "last_name" character varying(50) NOT NULL, "phone_number" character varying(20) NOT NULL, "address" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_f6bd589d3b8a701bf4e96ea9323" UNIQUE ("user_id"), CONSTRAINT "REL_f6bd589d3b8a701bf4e96ea932" UNIQUE ("user_id"), CONSTRAINT "PK_d10a929a480f2a72a2f7959323d" PRIMARY KEY ("owner_id"))`);
        await queryRunner.query(`CREATE TABLE "pets" ("pet_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "owner_id" uuid NOT NULL, "breed_id" uuid NOT NULL, "name" character varying(50) NOT NULL, "gender" character varying(10) NOT NULL, "date_of_birth" date, "weight_kg" numeric(5,2), "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_6944f2a6e74ce4aca8c41e43804" PRIMARY KEY ("pet_id"))`);
        await queryRunner.query(`CREATE TABLE "specialties" ("specialty_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, CONSTRAINT "UQ_565f38f8b0417c7dbd40e429782" UNIQUE ("name"), CONSTRAINT "PK_180d35e8d226268c2018828b2ae" PRIMARY KEY ("specialty_id"))`);
        await queryRunner.query(`CREATE TABLE "veterinarians" ("vet_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "first_name" character varying(50) NOT NULL, "last_name" character varying(50) NOT NULL, "license_number" character varying(50) NOT NULL, "specialty_id" uuid NOT NULL, "phone_number" character varying(20) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_a3ec466590c5768534b34a5a9e4" UNIQUE ("user_id"), CONSTRAINT "UQ_6fa09dfa32ac3b70d0e16511d50" UNIQUE ("license_number"), CONSTRAINT "REL_a3ec466590c5768534b34a5a9e" UNIQUE ("user_id"), CONSTRAINT "PK_9626a7a4bfe474511a9a46f4f01" PRIMARY KEY ("vet_id"))`);
        await queryRunner.query(`CREATE TABLE "appointment_statuses" ("appointment_status_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(20) NOT NULL, CONSTRAINT "UQ_dc14712927b80d8e607315e25bb" UNIQUE ("name"), CONSTRAINT "PK_4e1005a42ec8c0f9cd922a2a678" PRIMARY KEY ("appointment_status_id"))`);
        await queryRunner.query(`CREATE TABLE "appointments" ("appointment_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "pet_id" uuid NOT NULL, "vet_id" uuid NOT NULL, "appointment_status_id" uuid NOT NULL, "appointment_date" TIMESTAMP NOT NULL, "reason" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_dde485d1b7ca51845c075befb6b" PRIMARY KEY ("appointment_id"))`);
        await queryRunner.query(`CREATE TABLE "medical_records" ("record_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "pet_id" uuid NOT NULL, "vet_id" uuid NOT NULL, "appointment_id" uuid NOT NULL, "visit_date" TIMESTAMP NOT NULL, "diagnosis" text, "treatment_plan" text, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_4185307f688fcdf88d700b23631" UNIQUE ("appointment_id"), CONSTRAINT "REL_4185307f688fcdf88d700b2363" UNIQUE ("appointment_id"), CONSTRAINT "PK_9022f23b7a54a91b9693c027511" PRIMARY KEY ("record_id"))`);
        await queryRunner.query(`CREATE TABLE "medicines" ("medicine_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, "description" text, "unit_price" numeric(10,2), "stock_quantity" integer NOT NULL DEFAULT '0', CONSTRAINT "UQ_07f8fe9649327c6cffe35c5849b" UNIQUE ("name"), CONSTRAINT "PK_acd1872961ea1e9e697aa286ce1" PRIMARY KEY ("medicine_id"))`);
        await queryRunner.query(`CREATE TABLE "payment_statuses" ("payment_status_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(20) NOT NULL, CONSTRAINT "UQ_c53a7a4b4c263c378b03d3a1cfb" UNIQUE ("name"), CONSTRAINT "PK_27681ff7dc640906b64515aa720" PRIMARY KEY ("payment_status_id"))`);
        await queryRunner.query(`CREATE TABLE "payment_methods" ("payment_method_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(30) NOT NULL, CONSTRAINT "UQ_a793d7354d7c3aaf76347ee5a66" UNIQUE ("name"), CONSTRAINT "PK_397415468d59f5743a83c6c7bef" PRIMARY KEY ("payment_method_id"))`);
        await queryRunner.query(`CREATE TABLE "payments" ("payment_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "appointment_id" uuid NOT NULL, "payment_status_id" uuid NOT NULL, "payment_method_id" uuid NOT NULL, "amount" numeric(10,2) NOT NULL, "paid_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_9f49987820da519f855d04c82bd" UNIQUE ("appointment_id"), CONSTRAINT "REL_9f49987820da519f855d04c82b" UNIQUE ("appointment_id"), CONSTRAINT "PK_8866a3cfff96b8e17c2b204aae0" PRIMARY KEY ("payment_id"))`);
        await queryRunner.query(`CREATE TABLE "prescriptions" ("prescription_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "record_id" uuid NOT NULL, "issued_date" TIMESTAMP NOT NULL, CONSTRAINT "UQ_35b834d4e2583436008fdd86602" UNIQUE ("record_id"), CONSTRAINT "REL_35b834d4e2583436008fdd8660" UNIQUE ("record_id"), CONSTRAINT "PK_88ae21471f1463e211b485dc205" PRIMARY KEY ("prescription_id"))`);
        await queryRunner.query(`CREATE TABLE "prescription_details" ("detail_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "prescription_id" uuid NOT NULL, "medicine_id" uuid NOT NULL, "dosage" character varying(50) NOT NULL, "quantity" integer NOT NULL, "unit_price" numeric(10,2) NOT NULL, CONSTRAINT "PK_df490d21858a1d3fcfca8b69749" PRIMARY KEY ("detail_id"))`);
        await queryRunner.query(`CREATE TABLE "receptionists" ("receptionist_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "first_name" character varying(50) NOT NULL, "last_name" character varying(50) NOT NULL, "phone_number" character varying(20) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_fde5e1b9fcc6f5550e930098e2b" UNIQUE ("user_id"), CONSTRAINT "REL_fde5e1b9fcc6f5550e930098e2" UNIQUE ("user_id"), CONSTRAINT "PK_0447af41186e3e759bff66c9385" PRIMARY KEY ("receptionist_id"))`);
        await queryRunner.query(`CREATE TABLE "vacinations" ("vacination_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "pet_id" uuid NOT NULL, "vacine_name" character varying(100) NOT NULL, "administered_date" date NOT NULL, "next_due_date" date, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_f7c0e37c3fcb777ec719114b26a" PRIMARY KEY ("vacination_id"))`);
        await queryRunner.query(`ALTER TABLE "breeds" ADD CONSTRAINT "FK_0ea3bf7a9569bb26556fb5a7fb2" FOREIGN KEY ("species_id") REFERENCES "species"("species_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "admins" ADD CONSTRAINT "FK_2b901dd818a2a6486994d915a68" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "owners" ADD CONSTRAINT "FK_f6bd589d3b8a701bf4e96ea9323" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "pets" ADD CONSTRAINT "FK_d6c565fded8031d4cdd54fe1043" FOREIGN KEY ("owner_id") REFERENCES "owners"("owner_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "pets" ADD CONSTRAINT "FK_478d65b6063e614271e7d4bebad" FOREIGN KEY ("breed_id") REFERENCES "breeds"("breed_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "veterinarians" ADD CONSTRAINT "FK_a3ec466590c5768534b34a5a9e4" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "veterinarians" ADD CONSTRAINT "FK_9918c031b76f0a58bb7ae8933a5" FOREIGN KEY ("specialty_id") REFERENCES "specialties"("specialty_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "appointments" ADD CONSTRAINT "FK_47439f4739409e7e27f2e5444d5" FOREIGN KEY ("pet_id") REFERENCES "pets"("pet_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "appointments" ADD CONSTRAINT "FK_4377cba497054ff34d534eee651" FOREIGN KEY ("vet_id") REFERENCES "veterinarians"("vet_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "appointments" ADD CONSTRAINT "FK_ce62e3f2458badc0f528a4015bf" FOREIGN KEY ("appointment_status_id") REFERENCES "appointment_statuses"("appointment_status_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "medical_records" ADD CONSTRAINT "FK_00f48fa86cd43404c7c3f1cf691" FOREIGN KEY ("pet_id") REFERENCES "pets"("pet_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "medical_records" ADD CONSTRAINT "FK_d70c0c9727af782e845c699aa15" FOREIGN KEY ("vet_id") REFERENCES "veterinarians"("vet_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "medical_records" ADD CONSTRAINT "FK_4185307f688fcdf88d700b23631" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("appointment_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_9f49987820da519f855d04c82bd" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("appointment_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_554edc6d57ad7e4224865e3c396" FOREIGN KEY ("payment_status_id") REFERENCES "payment_statuses"("payment_status_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_12fd861c33c885f01b9a7da7d93" FOREIGN KEY ("payment_method_id") REFERENCES "payment_methods"("payment_method_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "prescriptions" ADD CONSTRAINT "FK_35b834d4e2583436008fdd86602" FOREIGN KEY ("record_id") REFERENCES "medical_records"("record_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "prescription_details" ADD CONSTRAINT "FK_15ac2c0a760ba909742b38e2172" FOREIGN KEY ("prescription_id") REFERENCES "prescriptions"("prescription_id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "prescription_details" ADD CONSTRAINT "FK_20d14538fd2904f6b57f4298d83" FOREIGN KEY ("medicine_id") REFERENCES "medicines"("medicine_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "receptionists" ADD CONSTRAINT "FK_fde5e1b9fcc6f5550e930098e2b" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "vacinations" ADD CONSTRAINT "FK_32a7d6503294c6afae277d3fb83" FOREIGN KEY ("pet_id") REFERENCES "pets"("pet_id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "vacinations" DROP CONSTRAINT "FK_32a7d6503294c6afae277d3fb83"`);
        await queryRunner.query(`ALTER TABLE "receptionists" DROP CONSTRAINT "FK_fde5e1b9fcc6f5550e930098e2b"`);
        await queryRunner.query(`ALTER TABLE "prescription_details" DROP CONSTRAINT "FK_20d14538fd2904f6b57f4298d83"`);
        await queryRunner.query(`ALTER TABLE "prescription_details" DROP CONSTRAINT "FK_15ac2c0a760ba909742b38e2172"`);
        await queryRunner.query(`ALTER TABLE "prescriptions" DROP CONSTRAINT "FK_35b834d4e2583436008fdd86602"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_12fd861c33c885f01b9a7da7d93"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_554edc6d57ad7e4224865e3c396"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_9f49987820da519f855d04c82bd"`);
        await queryRunner.query(`ALTER TABLE "medical_records" DROP CONSTRAINT "FK_4185307f688fcdf88d700b23631"`);
        await queryRunner.query(`ALTER TABLE "medical_records" DROP CONSTRAINT "FK_d70c0c9727af782e845c699aa15"`);
        await queryRunner.query(`ALTER TABLE "medical_records" DROP CONSTRAINT "FK_00f48fa86cd43404c7c3f1cf691"`);
        await queryRunner.query(`ALTER TABLE "appointments" DROP CONSTRAINT "FK_ce62e3f2458badc0f528a4015bf"`);
        await queryRunner.query(`ALTER TABLE "appointments" DROP CONSTRAINT "FK_4377cba497054ff34d534eee651"`);
        await queryRunner.query(`ALTER TABLE "appointments" DROP CONSTRAINT "FK_47439f4739409e7e27f2e5444d5"`);
        await queryRunner.query(`ALTER TABLE "veterinarians" DROP CONSTRAINT "FK_9918c031b76f0a58bb7ae8933a5"`);
        await queryRunner.query(`ALTER TABLE "veterinarians" DROP CONSTRAINT "FK_a3ec466590c5768534b34a5a9e4"`);
        await queryRunner.query(`ALTER TABLE "pets" DROP CONSTRAINT "FK_478d65b6063e614271e7d4bebad"`);
        await queryRunner.query(`ALTER TABLE "pets" DROP CONSTRAINT "FK_d6c565fded8031d4cdd54fe1043"`);
        await queryRunner.query(`ALTER TABLE "owners" DROP CONSTRAINT "FK_f6bd589d3b8a701bf4e96ea9323"`);
        await queryRunner.query(`ALTER TABLE "admins" DROP CONSTRAINT "FK_2b901dd818a2a6486994d915a68"`);
        await queryRunner.query(`ALTER TABLE "breeds" DROP CONSTRAINT "FK_0ea3bf7a9569bb26556fb5a7fb2"`);
        await queryRunner.query(`DROP TABLE "vacinations"`);
        await queryRunner.query(`DROP TABLE "receptionists"`);
        await queryRunner.query(`DROP TABLE "prescription_details"`);
        await queryRunner.query(`DROP TABLE "prescriptions"`);
        await queryRunner.query(`DROP TABLE "payments"`);
        await queryRunner.query(`DROP TABLE "payment_methods"`);
        await queryRunner.query(`DROP TABLE "payment_statuses"`);
        await queryRunner.query(`DROP TABLE "medicines"`);
        await queryRunner.query(`DROP TABLE "medical_records"`);
        await queryRunner.query(`DROP TABLE "appointments"`);
        await queryRunner.query(`DROP TABLE "appointment_statuses"`);
        await queryRunner.query(`DROP TABLE "veterinarians"`);
        await queryRunner.query(`DROP TABLE "specialties"`);
        await queryRunner.query(`DROP TABLE "pets"`);
        await queryRunner.query(`DROP TABLE "owners"`);
        await queryRunner.query(`DROP TABLE "admins"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TABLE "breeds"`);
        await queryRunner.query(`DROP TABLE "species"`);
    }

}
