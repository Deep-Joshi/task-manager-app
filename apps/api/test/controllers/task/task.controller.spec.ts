import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from '../../../src/app/controllers/task/tasks.controller';
import { TasksService } from '../../../src/app/services/task/tasks.service';
import { Task, RoleType } from '@secure-task-manager-app/data';
import { randomUUID } from 'crypto';

describe('TasksController', () => {
    let controller: TasksController;
    let service: TasksService;

    const mockTasksService = {
        create: jest.fn(),
        findAll: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
    };

    const mockUser = {
        id: 1,
        email: 'test@amazing.com',
        role: RoleType.DEVELOPER,
        roleId: 1,
        organizationId: 1,
    };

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
            controllers: [TasksController],
            providers: [
                {
                    provide: TasksService,
                    useValue: mockTasksService,
                },
            ],
        }).compile();

        controller = module.get<TasksController>(TasksController);
        service = module.get<TasksService>(TasksService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a new task', async () => {
            const taskData = {
                title: 'New Task',
                description: 'New Description',
                status: 'TODO' as any,
                category: 'FEATURE' as any,
            };

            const mockRequest = {
                id: randomUUID(),
                user: mockUser,
            };

            mockTasksService.create.mockResolvedValue(mockTask);

            const result = await controller.create(taskData, mockRequest);

            expect(service.create).toHaveBeenCalledWith(mockRequest.id, taskData, mockUser);
            expect(result).toEqual(mockTask);
        });

        it('should generate a random UUID if request.id is not provided', async () => {
            const taskData = {
                title: 'New Task',
                description: 'New Description',
            };

            const mockRequest = {
                user: mockUser,
            };

            mockTasksService.create.mockResolvedValue(mockTask);

            await controller.create(taskData, mockRequest);

            expect(service.create).toHaveBeenCalledWith(expect.any(String), taskData, mockUser);
        });
    });

    describe('findAll', () => {
        it('should return all tasks for the user', async () => {
            const mockTasks = [mockTask];
            const mockRequest = {
                id: randomUUID(),
                user: mockUser,
            };

            mockTasksService.findAll.mockResolvedValue(mockTasks);

            const result = await controller.findAll(mockRequest);

            expect(service.findAll).toHaveBeenCalledWith(mockRequest.id, mockUser);
            expect(result).toEqual(mockTasks);
        });

        it('should generate a random UUID if request.id is not provided', async () => {
            const mockTasks = [mockTask];
            const mockRequest = {
                user: mockUser,
            };

            mockTasksService.findAll.mockResolvedValue(mockTasks);

            await controller.findAll(mockRequest);

            expect(service.findAll).toHaveBeenCalledWith(expect.any(String), mockUser);
        });
    });

    describe('update', () => {
        it('should update an existing task', async () => {
            const taskId = 1;
            const updateData = {
                title: 'Updated Task',
                description: 'Updated Description',
            };

            const mockRequest = {
                id: randomUUID(),
                user: mockUser,
            };

            const updatedTask = { ...mockTask, ...updateData };
            mockTasksService.update.mockResolvedValue(updatedTask);

            const result = await controller.update(taskId, updateData, mockRequest);

            expect(service.update).toHaveBeenCalledWith(
                mockRequest.id,
                taskId,
                updateData,
                mockUser
            );
            expect(result).toEqual(updatedTask);
        });

        it('should generate a random UUID if request.id is not provided', async () => {
            const taskId = 1;
            const updateData = {
                title: 'Updated Task',
            };

            const mockRequest = {
                user: mockUser,
            };

            mockTasksService.update.mockResolvedValue(mockTask);

            await controller.update(taskId, updateData, mockRequest);

            expect(service.update).toHaveBeenCalledWith(
                expect.any(String),
                taskId,
                updateData,
                mockUser
            );
        });
    });

    describe('remove', () => {
        it('should delete a task', async () => {
            const taskId = 1;
            const mockRequest = {
                id: randomUUID(),
                user: mockUser,
            };

            mockTasksService.remove.mockResolvedValue(undefined);

            const result = await controller.remove(taskId, mockRequest);

            expect(service.remove).toHaveBeenCalledWith(mockRequest.id, taskId, mockUser);
            expect(result).toBeUndefined();
        });

        it('should generate a random UUID if request.id is not provided', async () => {
            const taskId = 1;
            const mockRequest = {
                user: mockUser,
            };

            mockTasksService.remove.mockResolvedValue(undefined);

            await controller.remove(taskId, mockRequest);

            expect(service.remove).toHaveBeenCalledWith(expect.any(String), taskId, mockUser);
        });
    });

    describe('error handling', () => {
        it('should propagate service errors in create', async () => {
            const taskData = { title: 'Test Task' };
            const mockRequest = { id: randomUUID(), user: mockUser };
            const error = new Error('Service error');

            mockTasksService.create.mockRejectedValue(error);

            await expect(controller.create(taskData, mockRequest)).rejects.toThrow(error);
        });

        it('should propagate service errors in findAll', async () => {
            const mockRequest = { id: randomUUID(), user: mockUser };
            const error = new Error('Service error');

            mockTasksService.findAll.mockRejectedValue(error);

            await expect(controller.findAll(mockRequest)).rejects.toThrow(error);
        });

        it('should propagate service errors in update', async () => {
            const taskId = 1;
            const updateData = { title: 'Updated Task' };
            const mockRequest = { id: randomUUID(), user: mockUser };
            const error = new Error('Service error');

            mockTasksService.update.mockRejectedValue(error);

            await expect(controller.update(taskId, updateData, mockRequest)).rejects.toThrow(error);
        });

        it('should propagate service errors in remove', async () => {
            const taskId = 1;
            const mockRequest = { id: randomUUID(), user: mockUser };
            const error = new Error('Service error');

            mockTasksService.remove.mockRejectedValue(error);

            await expect(controller.remove(taskId, mockRequest)).rejects.toThrow(error);
        });
    });
});
