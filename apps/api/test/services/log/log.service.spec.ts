import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LogService } from '../../../src/app/services/log/log.service';
import {
    Log,
    Permission,
    LogLevel,
    PermissionAction,
    PermissionResource,
    UserDTO,
    RoleType,
} from '@secure-task-manager-app/data';
import { hasPermission } from '../../../src/app/utilities/permission.util';

// Mock the permission utility
jest.mock('../../../src/app/utilities/permission.util', () => ({
    hasPermission: jest.fn(),
}));

describe(LogService.name, () => {
    let service: LogService;
    let logRepository: any;
    let permissionRepository: any;

    const mockLogRepository = {
        create: jest.fn(),
        save: jest.fn(),
        find: jest.fn(),
    };

    const mockPermissionRepository = {
        find: jest.fn(),
    };

    const mockUser: UserDTO = {
        id: 1,
        email: 'admin@amazing.com',
        role: RoleType.ADMINISTRATOR,
        roleId: 1,
        organizationId: 1,
    };

    const mockPermissions: Permission[] = [
        {
            id: 1,
            action: PermissionAction.READ,
            resource: PermissionResource.LOG,
            roleId: 1,
            role: {} as any,
        },
    ];

    const mockLog: Log = {
        id: '1',
        timestamp: new Date('2024-01-15T10:30:00.000Z'),
        requestId: 'req-123',
        level: LogLevel.INFO,
        userId: 1,
        userRole: RoleType.ADMINISTRATOR,
        message: 'User created a new task',
        tags: ['task', 'create'],
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                LogService,
                {
                    provide: getRepositoryToken(Log),
                    useValue: mockLogRepository,
                },
                {
                    provide: getRepositoryToken(Permission),
                    useValue: mockPermissionRepository,
                },
            ],
        }).compile();

        service = module.get<LogService>(LogService);
        logRepository = module.get(getRepositoryToken(Log));
        permissionRepository = module.get(getRepositoryToken(Permission));
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('log', () => {
        it('should successfully create a new log entry', async () => {
            const logData = {
                requestId: 'req-123',
                level: LogLevel.INFO,
                userId: 1,
                userRole: RoleType.ADMINISTRATOR,
                message: 'User performed an action',
                tags: ['action'],
            };

            const createdLog = { ...mockLog, ...logData };
            mockLogRepository.create.mockReturnValue(createdLog);
            mockLogRepository.save.mockResolvedValue(createdLog);

            await service.log(logData);

            expect(logRepository.create).toHaveBeenCalledWith({
                timestamp: expect.any(Date),
                requestId: logData.requestId,
                level: logData.level,
                userId: logData.userId,
                userRole: logData.userRole,
                message: logData.message,
                tags: logData.tags,
            });
            expect(logRepository.save).toHaveBeenCalledWith(createdLog);
        });

        it('should create log with default values when optional fields are missing', async () => {
            const logData = {
                userId: 1,
                userRole: RoleType.ADMINISTRATOR,
                message: 'User performed an action',
            };

            const createdLog = { ...mockLog, ...logData };
            mockLogRepository.create.mockReturnValue(createdLog);
            mockLogRepository.save.mockResolvedValue(createdLog);

            await service.log(logData as any);

            expect(logRepository.create).toHaveBeenCalledWith({
                timestamp: expect.any(Date),
                requestId: expect.any(String),
                level: LogLevel.INFO,
                userId: logData.userId,
                userRole: logData.userRole,
                message: logData.message,
                tags: [],
            });
        });

        it('should handle log creation errors', async () => {
            const logData = {
                userId: 1,
                userRole: RoleType.ADMINISTRATOR,
                message: 'User performed an action',
            };

            const error = new Error('Database error');
            mockLogRepository.create.mockReturnValue({});
            mockLogRepository.save.mockRejectedValue(error);

            await expect(service.log(logData as any)).rejects.toThrow(error);
        });

        it('should generate unique request ID when not provided', async () => {
            const logData = {
                userId: 1,
                userRole: RoleType.ADMINISTRATOR,
                message: 'User performed an action',
            };

            const createdLog = { ...mockLog, ...logData };
            mockLogRepository.create.mockReturnValue(createdLog);
            mockLogRepository.save.mockResolvedValue(createdLog);

            await service.log(logData as any);

            const createCall = mockLogRepository.create.mock.calls[0][0];
            expect(createCall.requestId).toBeDefined();
            expect(typeof createCall.requestId).toBe('string');
            expect(createCall.requestId.length).toBeGreaterThan(0);
        });
    });

    describe('find', () => {
        it('should return logs for user with proper permissions', async () => {
            const mockLogs = [mockLog];
            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockLogRepository.find.mockResolvedValue(mockLogs);

            const result = await service.find(mockUser);

            expect(permissionRepository.find).toHaveBeenCalledWith({
                where: { roleId: mockUser.roleId },
            });
            expect(hasPermission).toHaveBeenCalledWith(
                mockPermissions,
                PermissionAction.READ,
                PermissionResource.LOG
            );
            expect(logRepository.find).toHaveBeenCalledWith({
                where: {
                    timestamp: expect.any(Object),
                },
                order: {
                    timestamp: 'DESC',
                },
                take: 100,
            });
            expect(result).toEqual(mockLogs);
        });

        it('should throw error when user lacks permission to view logs', async () => {
            (hasPermission as jest.Mock).mockReturnValue(false);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);

            await expect(service.find(mockUser)).rejects.toThrow(
                `User: ${mockUser.id} does not have the necessary permissions to monitor logs`
            );
            expect(logRepository.find).not.toHaveBeenCalled();
        });

        it('should return empty array when no logs exist', async () => {
            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockLogRepository.find.mockResolvedValue([]);

            const result = await service.find(mockUser);

            expect(result).toEqual([]);
            expect(result).toHaveLength(0);
        });

        it('should filter logs to past 24 hours only', async () => {
            const mockLogs = [mockLog];
            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockLogRepository.find.mockResolvedValue(mockLogs);

            await service.find(mockUser);

            const findCall = mockLogRepository.find.mock.calls[0][0];
            expect(findCall.where.timestamp).toEqual(
                expect.objectContaining({
                    _type: 'moreThan',
                    _value: expect.any(Date),
                })
            );
        });

        it('should limit results to 100 logs maximum', async () => {
            const mockLogs = Array.from({ length: 100 }, (_, i) => ({ ...mockLog, id: i + 1 }));
            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockLogRepository.find.mockResolvedValue(mockLogs);

            const result = await service.find(mockUser);

            expect(result).toHaveLength(100);
            expect(logRepository.find).toHaveBeenCalledWith({
                where: expect.any(Object),
                order: { timestamp: 'DESC' },
                take: 100,
            });
        });

        it('should handle database errors when fetching logs', async () => {
            const error = new Error('Database connection failed');
            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockLogRepository.find.mockRejectedValue(error);

            await expect(service.find(mockUser)).rejects.toThrow(error);
        });

        it('should handle permission repository errors', async () => {
            const error = new Error('Permission lookup failed');
            mockPermissionRepository.find.mockRejectedValue(error);

            await expect(service.find(mockUser)).rejects.toThrow(error);
        });

        it('should return logs ordered by timestamp descending', async () => {
            const mockLogs = [mockLog];
            (hasPermission as jest.Mock).mockReturnValue(true);
            mockPermissionRepository.find.mockResolvedValue(mockPermissions);
            mockLogRepository.find.mockResolvedValue(mockLogs);

            await service.find(mockUser);

            expect(logRepository.find).toHaveBeenCalledWith({
                where: expect.any(Object),
                order: { timestamp: 'DESC' },
                take: 100,
            });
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
