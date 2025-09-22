import { Injectable } from '@nestjs/common';
import { LogService } from '../log';
import { LogLevel, RoleType } from '@secure-task-manager-app/data';

@Injectable()
export class BaseService {
    public constructor(private logService: LogService) {}

    public async healthCheck(): Promise<string> {
        return 'Healthy';
    }

    public async logMessage(
        requestId: string,
        level: LogLevel,
        userId: number,
        userRole: RoleType,
        message: string,
        tags: string[]
    ): Promise<void> {
        return this.logService.log({
            level,
            requestId,
            userId,
            userRole,
            message,
            tags,
        });
    }
}
