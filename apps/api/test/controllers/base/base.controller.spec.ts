import { Test, TestingModule } from '@nestjs/testing';
import { BaseController } from '../../../src/app/controllers/base/base.controller';
import { BaseService } from '../../../src/app/services/base/base.service';

describe(BaseController.name, () => {
    let controller: BaseController;
    let baseService: BaseService;

    const mockBaseService = {
        healthCheck: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [BaseController],
            providers: [
                {
                    provide: BaseService,
                    useValue: mockBaseService,
                },
            ],
        }).compile();

        controller = module.get<BaseController>(BaseController);
        baseService = module.get<BaseService>(BaseService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('healthcheck', () => {
        it('should return Healthy status when service is running', async () => {
            const expectedResponse = 'Healthy';
            mockBaseService.healthCheck.mockResolvedValue(expectedResponse);

            const result = await controller.healthcheck();

            expect(baseService.healthCheck).toHaveBeenCalledTimes(1);
            expect(result).toBe(expectedResponse);
        });

        it('should handle service errors gracefully', async () => {
            const serviceError = new Error('Service unavailable');
            mockBaseService.healthCheck.mockRejectedValue(serviceError);

            await expect(controller.healthcheck()).rejects.toThrow(serviceError);
            expect(baseService.healthCheck).toHaveBeenCalledTimes(1);
        });

        it('should return consistent response format', async () => {
            const expectedResponse = 'Healthy';
            mockBaseService.healthCheck.mockResolvedValue(expectedResponse);

            const result = await controller.healthcheck();

            expect(typeof result).toBe('string');
            expect(result).toBe('Healthy');
        });

        it('should handle multiple concurrent health check requests', async () => {
            const expectedResponse = 'Healthy';
            mockBaseService.healthCheck.mockResolvedValue(expectedResponse);

            const promises = Array.from({ length: 5 }, () => controller.healthcheck());
            const results = await Promise.all(promises);

            expect(baseService.healthCheck).toHaveBeenCalledTimes(5);
            results.forEach((result) => {
                expect(result).toBe(expectedResponse);
            });
        });

        it('should handle service timeout scenarios', async () => {
            const timeoutError = new Error('Service timeout');
            mockBaseService.healthCheck.mockRejectedValue(timeoutError);

            await expect(controller.healthcheck()).rejects.toThrow(timeoutError);
        });
    });
});
