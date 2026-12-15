import { Column, PrimaryGeneratedColumn, Entity } from "typeorm";

@Entity('species')
export class Species {
    @PrimaryGeneratedColumn('uuid')
    species_id: string;

    @Column({ type: 'varchar', length: 50, unique: true})
    name: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    description: string;

    @Column({ type: 'boolean', default: true })
    isactive: boolean;
}