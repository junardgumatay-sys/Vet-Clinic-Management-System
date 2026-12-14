import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Pet } from "../../pets/entities/pet.entity";

@Entity('vaccinations')
export class Vaccination {
    @PrimaryGeneratedColumn('uuid')
    vaccination_id: string

    @Column({ type: 'uuid' })
    pet_id: string

    @ManyToOne(() => Pet, { onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'pet_id' })
    pet: Pet

    @Column({ type: 'varchar', length: 100 })
    vaccine_name: string

    @Column({ type: 'date' })
    administered_date: Date

    @Column({ type: 'date', nullable: true })
    next_due_date: Date

    @CreateDateColumn ({ type: 'timestamp' })
    created_at: Date;

    @DeleteDateColumn({ type: 'timestamp', nullable: true })
    deleted_at: Date | null;
}
