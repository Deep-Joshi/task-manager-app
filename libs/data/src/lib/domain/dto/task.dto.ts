import { IsString, IsNotEmpty, IsEnum, IsInt, IsPositive, IsOptional } from 'class-validator';
import { TaskCategory, TaskStatus } from '../enums';

export class BaseTaskDTO {
    @IsString()
    @IsNotEmpty()
    public title: string;
}

export class CreateTaskDTO extends BaseTaskDTO {
    @IsString()
    @IsNotEmpty()
    public description: string;

    @IsEnum(TaskCategory)
    public category: TaskCategory;

    @IsEnum(TaskStatus)
    public status: TaskStatus;

    @IsOptional()
    @IsPositive()
    public organizationId?: number
}

export class UpdateTaskDTO extends BaseTaskDTO {
    @IsInt()
    @IsPositive()
    public id: number;

    @IsString()
    @IsNotEmpty()
    public description: string;

    @IsEnum(TaskCategory)
    public category: TaskCategory;

    @IsEnum(TaskStatus)
    public status: TaskStatus;

    @IsInt()
    @IsPositive()
    public organizationId: number;
}

export class TaskResponseDTO {
    public id: number;
    public title: string;
    public description: string;
    public category: TaskCategory;
    public status: TaskStatus;
    public organizationId: number;
}
