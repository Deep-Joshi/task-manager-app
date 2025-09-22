import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Organization, Role } from '.';

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    public id!: number;

    @Column({ unique: true })
    public email!: string;

    @Column()
    public password!: string;

    @Column()
    public organizationId!: number;

    @Column()
    public roleId!: number;

    @ManyToOne(() => Organization, (org) => org.users)
    @JoinColumn({ name: 'organizationId' })
    public organization!: Organization;

    @ManyToOne(() => Role)
    @JoinColumn({ name: 'roleId' })
    public role!: Role;
}
