import {
    IsEnum,
    IsInt,
    IsOptional,
    IsString,
    IsArray,
    ArrayNotEmpty,
    ArrayUnique,
} from 'class-validator';
import { RoleType } from '../../domain';
import { LogLevel } from '../enums';

export class CreateLogDTO {
    @IsInt()
    public userId: number;

    @IsString()
    public userRole: string;

    @IsString()
    public message: string;

    @IsEnum(LogLevel)
    public level: LogLevel;

    @IsString()
    public requestId: string;

    @IsOptional()
    @IsArray()
    @ArrayNotEmpty()
    @ArrayUnique()
    @IsString({ each: true })
    public tags: string[];
}

export class LogResponseDTO {
    public id: string;
    public timestamp: Date;
    public requestId: string;
    public level: LogLevel;
    public userId: number;
    public userRole: RoleType;
    public message: string;
    public tags?: string[];
}
