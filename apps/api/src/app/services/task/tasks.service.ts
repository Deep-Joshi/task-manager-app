import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
    LogLevel,
    Permission,
    PermissionAction,
    PermissionResource,
    RoleType,
    Task,
    UserDTO,
} from '@secure-task-manager-app/data';
import { hasPermission } from '../../utilities';
import { BaseService } from '../base';
import { LogService } from '../log';

@Injectable()
export class TasksService extends BaseService {
    public constructor(
        @InjectRepository(Task)
        private taskRepo: Repository<Task>,
        @InjectRepository(Permission)
        private permissionRepo: Repository<Permission>,
        logService: LogService
    ) {
        super(logService);
    }

    /*
     * Creates a new task with proper permission validation
     * Checks if user has CREATE permission for TASK resource
     * Uses user's organizationId if not provided in taskData
     */
    public async create(requestId: string, taskData: Partial<Task>, user: UserDTO): Promise<Task> {
        let message = `Attempting to create task: ${taskData.title}`;
        try {
            this.logMessage(requestId, LogLevel.INFO, user.id, user.role, message, [
                TasksService.name,
                this.create.name,
            ]);
            const permissions = await this.getCurrentUserPermissions(user);
            if (!hasPermission(permissions, PermissionAction.CREATE, PermissionResource.TASK)) {
                message = `User: ${user.id} does not have the necessary permissions to create tasks`;
                this.logMessage(requestId, LogLevel.WARN, user.id, user.role, message, [
                    TasksService.name,
                    this.create.name,
                ]);
                throw new ForbiddenException(message);
            }
            const createdTask = this.taskRepo.save(
                this.taskRepo.create({
                    ...taskData,
                    organizationId: taskData.organizationId ?? user.organizationId,
                })
            );
            message = `Successfully created new task: ${taskData.title}`;
            this.logMessage(requestId, LogLevel.INFO, user.id, user.role, message, [
                TasksService.name,
                this.create.name,
            ]);
            return createdTask;
        } catch (error) {
            message = `Failed to create task: ${taskData.title} due to an error: ${error.message}`;
            this.logMessage(requestId, LogLevel.ERROR, user.id, user.role, message, [
                TasksService.name,
                this.create.name,
            ]);
            throw new Error(message);
        }
    }

    /*
     * Retrieves all tasks based on user permissions and role
     * Administrators can see all tasks, others only see tasks from their organization
     */
    public async findAll(requestId: string, user: UserDTO): Promise<Task[]> {
        let message = '';
        try {
            const permissions = await this.getCurrentUserPermissions(user);
            if (!hasPermission(permissions, PermissionAction.READ, PermissionResource.TASK)) {
                message = `User: ${user.id} does not have the necessary permissions to view the tasks`;
                this.logMessage(requestId, LogLevel.WARN, user.id, user.role, message, [
                    TasksService.name,
                    this.findAll.name,
                ]);
                throw new ForbiddenException(message);
            }

            const allTasks = this.taskRepo.find({
                where:
                    user.role === RoleType.ADMINISTRATOR
                        ? {}
                        : { organizationId: user.organizationId },
            });

            return allTasks;
        } catch (error) {
            message = `Failed to fetch all the tasks due to an error: ${error.message}`;
            this.logMessage(requestId, LogLevel.ERROR, user.id, user.role, message, [
                TasksService.name,
                this.findAll.name,
            ]);
            throw new Error(message);
        }
    }

    /*
     * Retrieves a specific task by ID with permission validation
     * Checks if user has READ permission and can access the task
     * Non-administrators can only access tasks from their organization
     */
    public async findOne(requestId: string, id: number, user: UserDTO): Promise<Task> {
        let message = `Attempting to find task: ${id}`;
        try {
            this.logMessage(requestId, LogLevel.INFO, user.id, user.role, message, [
                TasksService.name,
                this.findOne.name,
            ]);

            const permissions = await this.getCurrentUserPermissions(user);
            if (!hasPermission(permissions, PermissionAction.READ, PermissionResource.TASK)) {
                message = `User: ${user.id} does not have the necessary permissions to view tasks`;
                this.logMessage(requestId, LogLevel.WARN, user.id, user.role, message, [
                    TasksService.name,
                    this.findOne.name,
                ]);
                throw new ForbiddenException(message);
            }

            const task = await this.taskRepo.findOne({
                where: { id },
            });

            if (!task) {
                message = 'Task not found';
                this.logMessage(requestId, LogLevel.WARN, user.id, user.role, message, [
                    TasksService.name,
                    this.findOne.name,
                ]);
                throw new NotFoundException(message);
            }

            if (
                user.role !== RoleType.ADMINISTRATOR &&
                task.organizationId !== user.organizationId
            ) {
                message = `User: ${user.id} does not have the necessary permissionss to view tasks outside your organization`;
                this.logMessage(requestId, LogLevel.WARN, user.id, user.role, message, [
                    TasksService.name,
                    this.findOne.name,
                ]);
                throw new ForbiddenException(message);
            }
            message = `Successfully found the task: ${id}`;
            this.logMessage(requestId, LogLevel.INFO, user.id, user.role, message, [
                TasksService.name,
                this.findOne.name,
            ]);
            return task;
        } catch (error) {
            message = `Failed to fetch task: ${id} due to an error: ${error.message}`;
            this.logMessage(requestId, LogLevel.ERROR, user.id, user.role, message, [
                TasksService.name,
                this.findOne.name,
            ]);
            throw new Error(message);
        }
    }

    /*
     * Updates an existing task with permission validation
     * Checks if user has UPDATE permission and can access the task
     * Non-administrators can only update tasks from their organization
     */
    public async update(
        requestId: string,
        id: number,
        taskData: Partial<Task>,
        user: UserDTO
    ): Promise<Task> {
        let message = `Attempting to update task: ${id}`;
        try {
            this.logMessage(requestId, LogLevel.INFO, user.id, user.role, message, [
                TasksService.name,
                this.update.name,
            ]);

            const permissions = await this.getCurrentUserPermissions(user);
            if (!hasPermission(permissions, PermissionAction.UPDATE, PermissionResource.TASK)) {
                message = `User: ${user.id} does not have the necessary permissions to update tasks`;
                this.logMessage(requestId, LogLevel.WARN, user.id, user.role, message, [
                    TasksService.name,
                    this.update.name,
                ]);
                throw new ForbiddenException(message);
            }

            const task = await this.findOne(requestId, id, user);
            if (
                user.role !== RoleType.ADMINISTRATOR &&
                task.organizationId !== user.organizationId
            ) {
                message = `User: ${user.id} does not have the necessary permissionss to update tasks outside your organization`;
                throw new ForbiddenException(message);
            }

            const organizationId = taskData.organizationId ?? task.organizationId;
            Object.assign(task, taskData, { organizationId });
            const updatedTask = await this.taskRepo.save(task);

            message = `Successfully updated the task: ${updatedTask.title}`;
            this.logMessage(requestId, LogLevel.INFO, user.id, user.role, message, [
                TasksService.name,
                this.update.name,
            ]);
            return updatedTask;
        } catch (error) {
            message = `Failed to update task: ${id} due to an error: ${error.message}`;
            this.logMessage(requestId, LogLevel.ERROR, user.id, user.role, message, [
                TasksService.name,
                this.update.name,
            ]);
            throw new Error(message);
        }
    }

    /*
     * Deletes a task with permission validation
     * Checks if user has DELETE permission and can access the task
     * Non-administrators can only delete tasks from their organization
     */
    public async remove(requestId: string, id: number, user: UserDTO): Promise<void> {
        let message = `Attempting to delete task: ${id}`;
        try {
            this.logMessage(requestId, LogLevel.INFO, user.id, user.role, message, [
                TasksService.name,
                this.remove.name,
            ]);

            const permissions = await this.getCurrentUserPermissions(user);
            if (!hasPermission(permissions, PermissionAction.DELETE, PermissionResource.TASK)) {
                message = `User: ${user.id} does not have the necessary permissions to delete tasks`;
                this.logMessage(requestId, LogLevel.WARN, user.id, user.role, message, [
                    TasksService.name,
                    this.remove.name,
                ]);
                throw new ForbiddenException(message);
            }

            const task = await this.findOne(requestId, id, user);
            if (
                user.role !== RoleType.ADMINISTRATOR &&
                task.organizationId !== user.organizationId
            ) {
                message = `User: ${user.id} does not have the necessary permissionss to delete tasks outside your organization`;
                this.logMessage(requestId, LogLevel.WARN, user.id, user.role, message, [
                    TasksService.name,
                    this.remove.name,
                ]);
                throw new ForbiddenException(message);
            }

            await this.taskRepo.remove(task);
            message = `Successfully deleted the task: ${id}`;
            this.logMessage(requestId, LogLevel.INFO, user.id, user.role, message, [
                TasksService.name,
                this.remove.name,
            ]);
        } catch (error) {
            message = `Failed to delete task: ${id} due to an error: ${error.message}`;
            this.logMessage(requestId, LogLevel.ERROR, user.id, user.role, message, [
                TasksService.name,
                this.remove.name,
            ]);
            throw new Error(message);
        }
    }

    /*
     * Retrieves all permissions for the current user based on their role
     */
    private async getCurrentUserPermissions(user: UserDTO): Promise<Permission[]> {
        return this.permissionRepo.find({
            where: { roleId: user.roleId },
        });
    }
}
