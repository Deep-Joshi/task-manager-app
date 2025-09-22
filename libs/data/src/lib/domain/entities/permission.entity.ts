import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { PermissionAction, PermissionResource } from '../enums';
import { Role } from '.';

@Entity()
export class Permission {
    @PrimaryGeneratedColumn()
    public id!: number;

    @Column({ type: 'enum', enum: PermissionAction })
    public action!: PermissionAction;

    @Column({ type: 'enum', enum: PermissionResource })
    public resource!: PermissionResource;

    @ManyToOne(() => Role, (role) => role.permissions, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'roleId' })
    public role!: Role;

    @Column()
    public roleId!: number;
}
