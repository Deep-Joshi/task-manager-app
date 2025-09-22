import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { User } from './user.entity';
import { Task } from './task.entity';

@Entity()
export class Organization {
    @PrimaryGeneratedColumn()
    public id!: number;

    @Column()
    public name!: string;

    @Column({ nullable: true })
    public parentOrgId?: number;

    @OneToMany(() => User, (user) => user.organization)
    public users!: User[];

    @OneToMany(() => Task, (task) => task.organization)
    public tasks!: Task[];
}
