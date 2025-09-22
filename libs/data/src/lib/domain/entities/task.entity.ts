import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Organization } from '.';
import { TaskCategory, TaskStatus } from '../enums';

@Entity()
export class Task {
    @PrimaryGeneratedColumn()
    public id!: number;

    @Column()
    public title!: string;

    @Column({ type: 'text', nullable: true })
    public description?: string;

    @Column({ type: 'enum', enum: TaskStatus, default: TaskStatus.TODO })
    public status!: TaskStatus;

    @Column({ type: 'enum', enum: TaskCategory, default: TaskCategory.FEATURE })
    public category!: TaskCategory;

    @Column()
    public organizationId!: number;

    @ManyToOne(() => Organization, (org) => org.tasks)
    @JoinColumn({ name: 'organizationId' })
    public organization!: Organization;
}
