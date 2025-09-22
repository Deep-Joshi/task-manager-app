import { Test, TestingModule } from '@nestjs/testing';
import { LogController } from '../../../src/app/controllers/log/log.controller';
import { LogService } from '../../../src/app/services/log/log.service';
import { Log, RoleType } from '@secure-task-manager-app/data';

describe(LogController.name, () => {
    let controller: LogController;
    let logService: LogService;

    const mockLogService = {
        find: jest.fn(),
    };

    const mockUser = {
        id: 1,
        email: 'admin@amazing.com',
        role: RoleType.ADMINISTRATOR,
        roleId: 1,
        organizationId: 1,
    };

    const mockLogs: Log[] = [
        {
            id: '1',
            timestamp: new Date('2024-01-15T10:30:00.000Z'),
            requestId: 'req-123',
            level: 'INFO' as any,
            userId: 1,
            userRole: RoleType.ADMINISTRATOR,
            message: 'User created a new task',
            tags: ['task', 'create'],
        },
        {
            id: '2',
            timestamp: new Date('2024-01-15T11:00:00.000Z'),
            requestId: 'req-124',
            level: 'WARN' as any,
            userId: 2,
            userRole: RoleType.MANAGER,
            message: 'Failed to update task due to permission',
            tags: ['task', 'update', 'permission'],
        },
    ];

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [LogController],
            providers: [
                {
                    provide: LogService,
                    useValue: mockLogService,
                },
            ],
        }).compile();

        controller = module.get<LogController>(LogController);
        logService = module.get<LogService>(LogService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('findLogs', () => {
        it('should return audit logs for administrator user', async () => {
            const mockRequest = {
                user: mockUser,
            };

            mockLogService.find.mockResolvedValue(mockLogs);

            const result = await controller.findLogs(mockRequest);

            expect(logService.find).toHaveBeenCalledWith(mockUser);
            expect(result).toEqual(mockLogs);
            expect(result).toHaveLength(2);
        });

        it('should return empty array when no logs exist', async () => {
            const mockRequest = {
                user: mockUser,
            };

            mockLogService.find.mockResolvedValue([]);

            const result = await controller.findLogs(mockRequest);

            expect(logService.find).toHaveBeenCalledWith(mockUser);
            expect(result).toEqual([]);
            expect(result).toHaveLength(0);
        });

        it('should handle permission denied for non-administrator users', async () => {
            const nonAdminUser = {
                id: 2,
                email: 'manager@amazing.com',
                role: RoleType.MANAGER,
                roleId: 2,
                organizationId: 1,
            };

            const mockRequest = {
                user: nonAdminUser,
            };

            const error = new Error(
                'User: 2 does not have the necessary permissions to monitor logs'
            );
            mockLogService.find.mockRejectedValue(error);

            await expect(controller.findLogs(mockRequest)).rejects.toThrow(error);
            expect(logService.find).toHaveBeenCalledWith(nonAdminUser);
        });

        it('should handle database connection errors', async () => {
            const mockRequest = {
                user: mockUser,
            };

            const dbError = new Error('Database connection failed');
            mockLogService.find.mockRejectedValue(dbError);

            await expect(controller.findLogs(mockRequest)).rejects.toThrow(dbError);
            expect(logService.find).toHaveBeenCalledWith(mockUser);
        });

        it('should handle service errors gracefully', async () => {
            const mockRequest = {
                user: mockUser,
            };

            const serviceError = new Error('Internal service error');
            mockLogService.find.mockRejectedValue(serviceError);

            await expect(controller.findLogs(mockRequest)).rejects.toThrow(serviceError);
        });

        it('should return logs with proper structure and data types', async () => {
            const mockRequest = {
                user: mockUser,
            };

            mockLogService.find.mockResolvedValue(mockLogs);

            const result = await controller.findLogs(mockRequest);

            expect(result[0]).toHaveProperty('id');
            expect(result[0]).toHaveProperty('timestamp');
            expect(result[0]).toHaveProperty('requestId');
            expect(result[0]).toHaveProperty('level');
            expect(result[0]).toHaveProperty('userId');
            expect(result[0]).toHaveProperty('userRole');
            expect(result[0]).toHaveProperty('message');
            expect(result[0]).toHaveProperty('tags');

            expect(typeof result[0].id).toBe('string');
            expect(result[0].timestamp).toBeInstanceOf(Date);
            expect(typeof result[0].requestId).toBe('string');
            expect(typeof result[0].level).toBe('string');
            expect(typeof result[0].userId).toBe('number');
            expect(typeof result[0].userRole).toBe('string');
            expect(typeof result[0].message).toBe('string');
            expect(Array.isArray(result[0].tags)).toBe(true);
        });

        it('should handle large number of logs efficiently', async () => {
            const mockRequest = {
                user: mockUser,
            };

            const largeLogArray = Array.from({ length: 1000 }, (_, index) => ({
                id: index + 1,
                timestamp: new Date(),
                requestId: `req-${index}`,
                level: 'INFO' as any,
                userId: 1,
                userRole: 'Administrator',
                message: `Log message ${index}`,
                tags: ['test'],
            }));

            mockLogService.find.mockResolvedValue(largeLogArray);

            const result = await controller.findLogs(mockRequest);

            expect(result).toHaveLength(1000);
            expect(logService.find).toHaveBeenCalledWith(mockUser);
        });
    });
});
