import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Req } from '@nestjs/common';
import { RoleType, Task } from '@secure-task-manager-app/data';
import { JwtGuard, Roles } from '@secure-task-manager-app/auth';
import { RolesGuard, TasksService } from '../../services';
import { randomUUID } from 'crypto';

@Controller('tasks')
@UseGuards(JwtGuard, RolesGuard)
export class TasksController {
    public constructor(private tasksService: TasksService) {}

    @Post()
    @Roles(RoleType.ADMINISTRATOR, RoleType.MANAGER)
    public async create(@Body() body: Partial<Task>, @Req() req: any): Promise<Task> {
        return this.tasksService.create(req.id ?? randomUUID(), body, req.user);
    }

    @Get()
    @Roles(RoleType.ADMINISTRATOR, RoleType.MANAGER, RoleType.DEVELOPER)
    public async findAll(@Req() req: any): Promise<Task[]> {
        return this.tasksService.findAll(req.id ?? randomUUID(), req.user);
    }

    @Put(':id')
    @Roles(RoleType.ADMINISTRATOR, RoleType.MANAGER)
    public async update(
        @Param('id') id: number,
        @Body() body: any,
        @Req() req: any
    ): Promise<Task> {
        return this.tasksService.update(req.id ?? randomUUID(), id, body, req.user);
    }

    @Delete(':id')
    @Roles(RoleType.ADMINISTRATOR)
    public async remove(@Param('id') id: number, @Req() req: any): Promise<void> {
        return this.tasksService.remove(req.id ?? randomUUID(), id, req.user);
    }
}
