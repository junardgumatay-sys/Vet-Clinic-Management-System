import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { AppModule } from '../app.module';
import { User } from '../modules/users/entities/user.entity';
import { Species } from '../modules/species/entities/species.entity';
import { AppointmentStatus } from '../modules/appointment_statuses/entities/appointment_status.entity';
import { PaymentStatus } from '../modules/payment_statuses/entities/payment_status.entity';
import { PaymentMethod } from '../modules/payment_methods/entities/payment_method.entity';
import { Admin } from '../modules/admins/entities/admin.entity';
import { UserRole } from '../common/enums/role.enum';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const dataSource = app.get(DataSource);

    const userRepo = dataSource.getRepository(User);
    const adminRepo = dataSource.getRepository(Admin);
    const adminEmail = 'admin@vetclinic.com';
    const existingAdmin = await userRepo.findOneBy({ email: adminEmail });
    const existingAdminProfile = existingAdmin
        ? await adminRepo.findOneBy({ user_id: existingAdmin.user_id })
        : null;
    const seedPassword = process.env.ADMIN_SEED_PASSWORD;
    if (!seedPassword || seedPassword.length < 12) {
        throw new Error('Seed preflight failed: set ADMIN_SEED_PASSWORD to a unique value of at least 12 characters');
    }
    const profileFields = {
        first_name: process.env.ADMIN_SEED_FIRST_NAME?.trim(),
        last_name: process.env.ADMIN_SEED_LAST_NAME?.trim(),
        phone_number: process.env.ADMIN_SEED_PHONE_NUMBER?.trim(),
    };
    if (!existingAdminProfile && (!profileFields.first_name || !profileFields.last_name || !profileFields.phone_number)) {
        throw new Error('Seed preflight failed: set ADMIN_SEED_FIRST_NAME, ADMIN_SEED_LAST_NAME, and ADMIN_SEED_PHONE_NUMBER to create the missing admin profile');
    }

    console.log('🌱 Starting database seed...');

    // 1. Seed Species (column is `name`)
    const speciesRepo = dataSource.getRepository(Species);
    const defaultSpecies = ['Dog', 'Cat', 'Bird', 'Rabbit'];
    for (const name of defaultSpecies) {
        const exists = await speciesRepo.findOneBy({ name });
        if (!exists) {
        await speciesRepo.save(speciesRepo.create({ name }));
        }
    }

    // 2. Seed Appointment Statuses
    const apptStatusRepo = dataSource.getRepository(AppointmentStatus);
    const defaultApptStatuses = ['Scheduled', 'Completed', 'Cancelled', 'No-Show'];
    for (const name of defaultApptStatuses) {
        const exists = await apptStatusRepo.findOneBy({ name });
        if (!exists) {
        await apptStatusRepo.save(apptStatusRepo.create({ name }));
        }
    }

    // 3. Seed Payment Statuses
    const payStatusRepo = dataSource.getRepository(PaymentStatus);
    const defaultPayStatuses = ['Pending', 'Paid', 'Failed', 'Refunded'];
    for (const name of defaultPayStatuses) {
        const exists = await payStatusRepo.findOneBy({ name });
        if (!exists) {
        await payStatusRepo.save(payStatusRepo.create({ name }));
        }
    }

    // 4. Seed Payment Methods
    const payMethodRepo = dataSource.getRepository(PaymentMethod);
    const defaultPayMethods = ['Cash', 'Credit Card', 'GCash', 'Bank Transfer'];
    for (const name of defaultPayMethods) {
        const exists = await payMethodRepo.findOneBy({ name });
        if (!exists) {
        await payMethodRepo.save(payMethodRepo.create({ name }));
        }
    }

    const password_hash = await bcrypt.hash(seedPassword, 10);
    await dataSource.transaction(async (manager) => {
        const adminUser = existingAdmin
            ? Object.assign(existingAdmin, { role: UserRole.ADMIN, password_hash })
            : manager.create(User, {
                email: adminEmail,
                password_hash,
                role: UserRole.ADMIN,
            });
        const savedAdmin = await manager.save(adminUser);

        if (!existingAdminProfile) {
            await manager.save(manager.create(Admin, {
                user_id: savedAdmin.user_id,
                first_name: profileFields.first_name!,
                last_name: profileFields.last_name!,
                phone_number: profileFields.phone_number!,
            }));
        }
    });
    console.log(existingAdmin ? 'ℹ️  Seeded administrator account and profile ensured.' : '✅ Created seeded administrator account and profile.');

    console.log('🎉 Seeding complete!');
    await app.close();
}

bootstrap().catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
});