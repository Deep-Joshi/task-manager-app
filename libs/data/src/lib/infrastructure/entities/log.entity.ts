import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import { LogLevel } from '../enums';
import { RoleType } from '../../domain';

@Entity()
export class Log {
    @PrimaryGeneratedColumn()
    public id!: string;

    @CreateDateColumn()
    public timestamp!: Date;

    @Column()
    public requestId!: string;

    @Column({ type: 'enum', enum: LogLevel })
    public level!: LogLevel;

    @Column()
    public userId!: number;

    @Column({ type: 'enum', enum: RoleType })
    public userRole!: RoleType;

    @Column()
    public message!: string;

    @Column('simple-array', { nullable: true })
    public tags?: string[];
}
