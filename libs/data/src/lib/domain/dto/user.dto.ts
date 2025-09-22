import { IsEmail, IsEnum, IsInt, IsPositive } from 'class-validator';
import { RoleType } from '../enums';

export class UserDTO {
    @IsInt()
    @IsPositive()
    public id: number;

    @IsEmail()
    public email: string;

    @IsEnum(RoleType)
    public role: RoleType;

    @IsInt()
    @IsPositive()
    public roleId: number;

    @IsInt()
    @IsPositive()
    public organizationId: number;
}
