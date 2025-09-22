import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TasksService } from '../../../src/app/services/task/tasks.service';
import { LogService } from '../../../src/app/services/log/log.service';
import {
    Task,
    Permission,
    UserDTO,
    RoleType,
    PermissionAction,
    PermissionResource,
} from '@secure-task-manager-app/data';
import { hasPermission } from '../../../src/app/utilities/permission.util';

jest.mock('../../../src/app/utilities/permission.util', () => ({
    hasPermission: jest.fn(),
}));

describe('TasksService', () => {
    let service: TasksService;
    let taskRepository: any;
    let permissionRepository: any;
    let logService: LogService;

    const mockTaskRepository = {
        create: jest.fn(),
        save: jest.fn(),
        find: jest.fn(),
        findOne: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        remove: jest.fn(),
    };

    const mockPermissionRepository = {
        find: jest.fn(),
    };

    const mockLogService = {
        log: jest.fn(),
    };

    const mockUser: UserDTO = {
        id: 1,
        email: 'admin@amazing.com',
        role: RoleType.ADMINISTRATOR,
        roleId: 1,
        organizationId: 1,
    };

    const mockManagerUser: UserDTO = {
        id: 2,
        email: 'manager@amazing.com',
        role: RoleType.MANAGER,
        roleId: 2,
        organizationId: 1,
    };

    const mockDeveloperUser: UserDTO = {
        id: 3,
        email: 'developer@amazing.com',
        role: RoleType.DEVELOPER,
        roleId: 3,
        organizationId: 1,
    };

    const mockPermissions: Permission[] = [
        {
            id: 1,
            action: PermissionAction.CREATE,
            resource: PermissionResource.TASK,
            roleId: 1,
            role: {} as any,
        },
        {
            id: 2,
            action: PermissionAction.READ,
            resource: PermissionResource.TASK,
            roleId: 1,
            role: {} as any,
        },
        {
            id: 3,
            action: PermissionAction.UPDATE,
            resource: PermissionResource.TASK,
            roleId: 1,
            role: {} as any,
        },
        {
            id: 4,
            action: PermissionAction.DELETE,
            resource: PermissionResource.TASK,
            roleId: 1,
            role: {} as any,
        },
    ];

    const mockTask: Task = {
        id: 1,
        title: 'Test Task',
        description: 'Test Description',
        status: 'TODO' as any,
        category: 'FEATURE' as any,
        organizationId: 1,
        organization: {} as any,
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TasksService,
                {
                    provide: getRepositoryToken(Task),
                    useValue: mockTaskRepository,
                },
                {
                    provide: getRepositoryToken(Permission),
                    useValue: mockPermissionRepository,
                },
                {
                    provide: LogService,
                    useValue: mockLogService,
                },
            ],
        }).compile();

        service = module.get<TasksService>(TasksService);
        taskRepository = module.get(getRepositoryToken(Task));
        permissionRepository = module.get(getRepositoryToken(Permission));
        logService = module.get<LogService>(LogService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should successfully create a new task for administrator', async () => {
            const requestId = 'req-123';
            const taskData = {
                title: 'New Task',
                description: 'New Description',
                status: 'TODO' as any,
                category: 'FEATURE' as any,
                organizationId: 1,
            };

            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockTaskRepository.create.mockReturnValue(mockTask);
            mockTaskRepository.save.mockResolvedValue(mockTask);

            const result = await service.create(requestId, taskData, mockUser);

            expect(permissionRepository.find).toHaveBeenCalledWith({
                where: { roleId: mockUser.roleId },
            });
            expect(hasPermission).toHaveBeenCalledWith(
                mockPermissions,
                PermissionAction.CREATE,
                PermissionResource.TASK
            );
            expect(taskRepository.create).toHaveBeenCalledWith(taskData);
            expect(taskRepository.save).toHaveBeenCalledWith(mockTask);
            expect(logService.log).toHaveBeenCalled();
            expect(result).toEqual(mockTask);
        });

        it('should throw ForbiddenException when user lacks CREATE permission', async () => {
            const requestId = 'req-123';
            const taskData = {
                title: 'New Task',
                description: 'New Description',
                organizationId: 1,
            };

            (hasPermission as jest.Mock).mockReturnValue(false);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);

            await expect(service.create(requestId, taskData, mockDeveloperUser)).rejects.toThrow(
                'User: 3 does not have the necessary permissions to create tasks'
            );
            expect(taskRepository.create).not.toHaveBeenCalled();
        });

        it('should handle database errors during task creation', async () => {
            const requestId = 'req-123';
            const taskData = {
                title: 'New Task',
                description: 'New Description',
                organizationId: 1,
            };

            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockTaskRepository.create.mockReturnValue(mockTask);
            const dbError = new Error('Database connection failed');
            mockTaskRepository.save.mockRejectedValue(dbError);

            await expect(service.create(requestId, taskData, mockUser)).rejects.toThrow(dbError);
        });
    });

    describe('findAll', () => {
        it('should return all tasks for administrator', async () => {
            const requestId = 'req-123';
            const mockTasks = [mockTask];

            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockTaskRepository.find.mockResolvedValue(mockTasks);

            const result = await service.findAll(requestId, mockUser);

            expect(hasPermission).toHaveBeenCalledWith(
                mockPermissions,
                PermissionAction.READ,
                PermissionResource.TASK
            );
            expect(taskRepository.find).toHaveBeenCalledWith({ where: {} });
            expect(result).toEqual(mockTasks);
        });

        it('should return tasks filtered by organization for non-administrator', async () => {
            const requestId = 'req-123';
            const mockTasks = [mockTask];

            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockTaskRepository.find.mockResolvedValue(mockTasks);

            const result = await service.findAll(requestId, mockManagerUser);

            expect(taskRepository.find).toHaveBeenCalledWith({
                where: { organizationId: mockManagerUser.organizationId },
            });
            expect(result).toEqual(mockTasks);
        });

        it('should throw ForbiddenException when user lacks READ permission', async () => {
            const requestId = 'req-123';

            (hasPermission as jest.Mock).mockReturnValue(false);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);

            await expect(service.findAll(requestId, mockDeveloperUser)).rejects.toThrow(
                'User: 3 does not have the necessary permissions to view the tasks'
            );
            expect(taskRepository.find).not.toHaveBeenCalled();
        });

        it('should return empty array when no tasks exist', async () => {
            const requestId = 'req-123';

            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockTaskRepository.find.mockResolvedValue([]);

            const result = await service.findAll(requestId, mockUser);

            expect(result).toEqual([]);
            expect(result).toHaveLength(0);
        });
    });

    describe('findOne', () => {
        it('should return task for administrator', async () => {
            const requestId = 'req-123';
            const taskId = 1;

            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockTaskRepository.findOne.mockResolvedValue(mockTask);

            const result = await service.findOne(requestId, taskId, mockUser);

            expect(hasPermission).toHaveBeenCalledWith(
                mockPermissions,
                PermissionAction.READ,
                PermissionResource.TASK
            );
            expect(taskRepository.findOne).toHaveBeenCalledWith({
                where: { id: taskId },
            });
            expect(result).toEqual(mockTask);
        });

        it('should return task for non-administrator if task belongs to their organization', async () => {
            const requestId = 'req-123';
            const taskId = 1;
            const taskInUserOrg = { ...mockTask, organizationId: mockManagerUser.organizationId };

            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockTaskRepository.findOne.mockResolvedValue(taskInUserOrg);

            const result = await service.findOne(requestId, taskId, mockManagerUser);

            expect(taskRepository.findOne).toHaveBeenCalledWith({
                where: { id: taskId },
            });
            expect(result).toEqual(taskInUserOrg);
        });

        it('should throw NotFoundException when task does not exist', async () => {
            const requestId = 'req-123';
            const taskId = 999;

            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockTaskRepository.findOne.mockResolvedValue(null);

            await expect(service.findOne(requestId, taskId, mockUser)).rejects.toThrow(
                'Task not found'
            );
        });

        it('should throw ForbiddenException when user lacks READ permission', async () => {
            const requestId = 'req-123';
            const taskId = 1;

            (hasPermission as jest.Mock).mockReturnValue(false);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);

            await expect(service.findOne(requestId, taskId, mockDeveloperUser)).rejects.toThrow(
                'User: 3 does not have the necessary permissions to view tasks'
            );
        });
    });

    describe('update', () => {
        it('should successfully update task for administrator', async () => {
            const requestId = 'req-123';
            const taskId = 1;
            const updateData = {
                title: 'Updated Task',
                description: 'Updated Description',
            };
            const updatedTask = { ...mockTask, ...updateData };

            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockTaskRepository.findOne.mockResolvedValue(mockTask);
            mockTaskRepository.save.mockResolvedValue(updatedTask);

            const result = await service.update(requestId, taskId, updateData, mockUser);

            expect(hasPermission).toHaveBeenCalledWith(
                mockPermissions,
                PermissionAction.UPDATE,
                PermissionResource.TASK
            );
            expect(taskRepository.findOne).toHaveBeenCalledWith({
                where: { id: taskId },
            });
            expect(taskRepository.save).toHaveBeenCalledWith(updatedTask);
            expect(result).toEqual(updatedTask);
        });

        it('should throw ForbiddenException when user lacks UPDATE permission', async () => {
            const requestId = 'req-123';
            const taskId = 1;
            const updateData = { title: 'Updated Task' };

            (hasPermission as jest.Mock).mockReturnValue(false);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);

            await expect(
                service.update(requestId, taskId, updateData, mockDeveloperUser)
            ).rejects.toThrow('User: 3 does not have the necessary permissions to update tasks');
        });

        it('should throw NotFoundException when task does not exist', async () => {
            const requestId = 'req-123';
            const taskId = 999;
            const updateData = { title: 'Updated Task' };

            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockTaskRepository.findOne.mockResolvedValue(null);

            await expect(service.update(requestId, taskId, updateData, mockUser)).rejects.toThrow(
                'Task not found'
            );
        });
    });

    describe('remove', () => {
        it('should successfully delete task for administrator', async () => {
            const requestId = 'req-123';
            const taskId = 1;

            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockTaskRepository.findOne.mockResolvedValue(mockTask);
            mockTaskRepository.remove.mockResolvedValue(undefined);

            await service.remove(requestId, taskId, mockUser);

            expect(hasPermission).toHaveBeenCalledWith(
                mockPermissions,
                PermissionAction.DELETE,
                PermissionResource.TASK
            );
            expect(taskRepository.findOne).toHaveBeenCalledWith({
                where: { id: taskId },
            });
            expect(taskRepository.remove).toHaveBeenCalledWith(mockTask);
        });

        it('should throw ForbiddenException when user lacks DELETE permission', async () => {
            const requestId = 'req-123';
            const taskId = 1;

            (hasPermission as jest.Mock).mockReturnValue(false);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);

            await expect(service.remove(requestId, taskId, mockManagerUser)).rejects.toThrow(
                'User: 2 does not have the necessary permissions to delete tasks'
            );
        });

        it('should throw NotFoundException when task does not exist', async () => {
            const requestId = 'req-123';
            const taskId = 999;

            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockTaskRepository.findOne.mockResolvedValue(null);

            await expect(service.remove(requestId, taskId, mockUser)).rejects.toThrow(
                'Task not found'
            );
        });
    });

    describe('getCurrentUserPermissions', () => {
        it('should fetch user permissions by role ID', async () => {
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);

            const result = await service['getCurrentUserPermissions'](mockUser);

            expect(permissionRepository.find).toHaveBeenCalledWith({
                where: { roleId: mockUser.roleId },
            });
            expect(result).toEqual(mockPermissions);
        });

        it('should handle empty permissions for user', async () => {
            mockPermissionRepository.find.mockResolvedValue([]);

            const result = await service['getCurrentUserPermissions'](mockUser);

            expect(result).toEqual([]);
        });
    });
});
