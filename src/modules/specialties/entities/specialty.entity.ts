import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('specialties')
export class Specialty {
    @PrimaryGeneratedColumn('uuid')
    specialty_id: string;

    @Column({ type: 'varchar', length: 100, unique: true})
    name: string

    @Column({ type: 'varchar', length: 255, nullable: true })
    description: string

    @Column({ type: 'boolean', default: true })
    isactive: boolean
}
