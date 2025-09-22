import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { RoleType } from '../enums';
import { Permission } from '.';

@Entity()
export class Role {
    @PrimaryGeneratedColumn()
    public id!: number;

    @Column({ type: 'enum', enum: RoleType, unique: true })
    public name!: RoleType;

    @OneToMany(() => Permission, (perm) => perm.role)
    public permissions!: Permission[];
}
