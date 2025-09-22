import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { v4 as uuid } from 'uuid';
import {
    LogLevel,
    Permission,
    PermissionResource,
    PermissionAction,
    UserDTO,
    CreateLogDTO,
    Log,
} from '@secure-task-manager-app/data';
import { hasPermission } from '../../utilities';

@Injectable()
export class LogService {
    public constructor(
        @InjectRepository(Log) private repo: Repository<Log>,
        @InjectRepository(Permission)
        private permissionRepo: Repository<Permission>
    ) {}

    public async log(params: CreateLogDTO): Promise<void> {
        const log = this.repo.create({
            timestamp: new Date(),
            requestId: params.requestId ?? uuid(),
            level: params.level ?? LogLevel.INFO,
            userId: params.userId,
            userRole: params.userRole,
            message: params.message,
            tags: params.tags ?? [],
        } as any);
        await this.repo.save(log);
    }

    public async find(user: UserDTO): Promise<Log[]> {
        const permissions = await this.getCurrentUserPermissions(user);
        if (!hasPermission(permissions, PermissionAction.READ, PermissionResource.LOG)) {
            throw new ForbiddenException(
                `User: ${user.id} does not have the necessary permissions to monitor logs`
            );
        }
        return this.repo.find({
            where: {
                timestamp: MoreThan(new Date(Date.now() - 24 * 60 * 60 * 1000)), // past 24 hours only
            },
            order: {
                timestamp: 'DESC',
            },
            take: 100,
        });
    }

    private async getCurrentUserPermissions(user: UserDTO): Promise<Permission[]> {
        return this.permissionRepo.find({
            where: { roleId: user.roleId },
        });
    }
}
