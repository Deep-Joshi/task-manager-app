import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { LogService, RolesGuard } from '../../services';
import { JwtGuard, Roles } from '@secure-task-manager-app/auth';
import { Log, RoleType } from '@secure-task-manager-app/data';

@Controller('audit-log')
@UseGuards(JwtGuard, RolesGuard)
export class LogController {
    public constructor(private logService: LogService) {}

    @Get()
    @Roles(RoleType.ADMINISTRATOR)
    public async findLogs(@Req() req: any): Promise<Log[]> {
        return this.logService.find(req.user);
    }
}
