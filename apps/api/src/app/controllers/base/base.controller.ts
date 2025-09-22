import { Controller, Get } from '@nestjs/common';
import { BaseService } from '../../services';

@Controller()
export class BaseController {
    public constructor(private readonly appService: BaseService) {}

    @Get('healthcheck')
    public async healthcheck(): Promise<string> {
        return this.appService.healthCheck();
    }
}
