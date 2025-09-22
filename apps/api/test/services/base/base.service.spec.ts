import { Test, TestingModule } from '@nestjs/testing';
import { BaseService } from '../../../src/app/services/base/base.service';
import { LogService } from '../../../src/app/services/log/log.service';
import { LogLevel, RoleType } from '@secure-task-manager-app/data';

describe(BaseService.name, () => {
    let service: BaseService;
    let logService: LogService;

    const mockLogService = {
        log: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                BaseService,
                {
                    provide: LogService,
                    useValue: mockLogService,
                },
            ],
        }).compile();

        service = module.get<BaseService>(BaseService);
        logService = module.get<LogService>(LogService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('healthCheck', () => {
        it('should return Healthy status', async () => {
            const result = await service.healthCheck();

            expect(result).toBe('Healthy');
        });

        it('should return consistent response', async () => {
            const result1 = await service.healthCheck();
            const result2 = await service.healthCheck();

            expect(result1).toBe(result2);
            expect(result1).toBe('Healthy');
        });

        it('should return string type', async () => {
            const result = await service.healthCheck();

            expect(typeof result).toBe('string');
        });
    });

    describe('logMessage', () => {
        it('should log message with all parameters', async () => {
            const requestId = 'req-123';
            const level = LogLevel.INFO;
            const userId = 1;
            const userRole = RoleType.ADMINISTRATOR;
            const message = 'Test log message';
            const tags = ['test', 'logging'];

            await service.logMessage(requestId, level, userId, userRole, message, tags);

            expect(logService.log).toHaveBeenCalledWith({
                requestId,
                level,
                userId,
                userRole,
                message,
                tags,
            });
        });

        it('should log message with minimal parameters', async () => {
            const requestId = 'req-456';
            const level = LogLevel.WARN;
            const userId = 2;
            const userRole = RoleType.MANAGER;
            const message = 'Warning message';

            await service.logMessage(requestId, level, userId, userRole, message, []);

            expect(logService.log).toHaveBeenCalledWith({
                requestId,
                level,
                userId,
                userRole,
                message,
                tags: [],
            });
        });

        it('should handle different log levels', async () => {
            const requestId = 'req-789';
            const userId = 3;
            const userRole = RoleType.DEVELOPER;
            const message = 'Error occurred';

            const levels = [LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];

            for (const level of levels) {
                await service.logMessage(requestId, level, userId, userRole, message, []);
            }

            expect(logService.log).toHaveBeenCalledTimes(3);
            levels.forEach((level, index) => {
                expect(logService.log).toHaveBeenNthCalledWith(index + 1, {
                    requestId,
                    level,
                    userId,
                    userRole,
                    message,
                    tags: [],
                });
            });
        });

        it('should handle empty tags array', async () => {
            const requestId = 'req-000';
            const level = LogLevel.INFO;
            const userId = 1;
            const userRole = RoleType.ADMINISTRATOR;
            const message = 'Message without tags';
            const tags: string[] = [];

            await service.logMessage(requestId, level, userId, userRole, message, tags);

            expect(logService.log).toHaveBeenCalledWith({
                requestId,
                level,
                userId,
                userRole,
                message,
                tags: [],
            });
        });

        it('should handle undefined tags parameter', async () => {
            const requestId = 'req-111';
            const level = LogLevel.INFO;
            const userId = 1;
            const userRole = RoleType.ADMINISTRATOR;
            const message = 'Message with undefined tags';

            await service.logMessage(requestId, level, userId, userRole, message, undefined);

            expect(logService.log).toHaveBeenCalledWith({
                requestId,
                level,
                userId,
                userRole,
                message,
                tags: undefined,
            });
        });

        it('should handle log service errors', async () => {
            const requestId = 'req-222';
            const level = LogLevel.ERROR;
            const userId = 1;
            const userRole = RoleType.ADMINISTRATOR;
            const message = 'This should fail';

            const error = new Error('Log service unavailable');
            mockLogService.log.mockRejectedValue(error);

            await expect(
                service.logMessage(requestId, level, userId, userRole, message, [])
            ).rejects.toThrow('Log service unavailable');
        });
    });
});
