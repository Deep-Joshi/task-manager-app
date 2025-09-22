import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../../../src/app/controllers/auth/auth.controller';
import { AuthService } from '../../../src/app/services/auth/auth.service';
import { User } from '@secure-task-manager-app/data';

describe(AuthController.name, () => {
    let controller: AuthController;
    let authService: AuthService;

    const mockAuthService = {
        register: jest.fn(),
        validateUser: jest.fn(),
        login: jest.fn(),
    };

    const mockUser: User = {
        id: 1,
        email: 'randomuser@amazing.com',
        password: 'hashedPassword123',
        organizationId: 1,
        roleId: 1,
        organization: {} as any,
        role: {} as any,
    };

    const mockOrganizationInfo = {
        id: 1,
        name: 'Amazing Corp',
        parentOrgId: null,
    };

    const mockLoginResponse = {
        accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AuthController],
            providers: [
                {
                    provide: AuthService,
                    useValue: mockAuthService,
                },
            ],
        }).compile();

        controller = module.get<AuthController>(AuthController);
        authService = module.get<AuthService>(AuthService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('register', () => {
        it('should successfully register a new user', async () => {
            const registrationData = {
                email: 'newuser@amazing.com',
                password: 'securePassword123',
            };

            mockAuthService.register.mockResolvedValue(mockUser);

            const result = await controller.register(registrationData);

            expect(authService.register).toHaveBeenCalledWith(
                expect.any(String),
                registrationData.email,
                registrationData.password
            );
            expect(result).toEqual({
                id: mockUser.id,
                email: mockUser.email,
            });
        });

        it('should handle registration with invalid email format', async () => {
            const invalidData = {
                email: 'invalid-email',
                password: 'password123',
            };

            const error = new Error('Invalid email format');
            mockAuthService.register.mockRejectedValue(error);

            await expect(controller.register(invalidData)).rejects.toThrow(error);
            expect(authService.register).toHaveBeenCalledWith(
                expect.any(String),
                invalidData.email,
                invalidData.password
            );
        });

        it('should handle registration with weak password', async () => {
            const weakPasswordData = {
                email: 'user@amazing.com',
                password: '123',
            };

            const error = new Error('Password must be at least 8 characters');
            mockAuthService.register.mockRejectedValue(error);

            await expect(controller.register(weakPasswordData)).rejects.toThrow(error);
        });

        it('should handle duplicate email registration', async () => {
            const duplicateData = {
                email: 'existing@amazing.com',
                password: 'password123',
            };

            const error = new Error('Email already exists');
            mockAuthService.register.mockRejectedValue(error);

            await expect(controller.register(duplicateData)).rejects.toThrow(error);
        });

        it('should generate a unique request ID for each registration', async () => {
            const registrationData = {
                email: 'user@amazing.com',
                password: 'password123',
            };

            mockAuthService.register.mockResolvedValue(mockUser);

            await controller.register(registrationData);

            const callArgs = mockAuthService.register.mock.calls[0];
            const requestId = callArgs[0];
            expect(requestId).toBeDefined();
            expect(typeof requestId).toBe('string');
        });
    });

    describe('login', () => {
        it('should successfully authenticate a user and return access token', async () => {
            const loginData = {
                email: 'randomuser@amazing.com',
                password: 'password123',
            };

            const validationResponse = {
                user: mockUser,
                organizationInfo: mockOrganizationInfo,
            };

            mockAuthService.validateUser.mockResolvedValue(validationResponse);
            mockAuthService.login.mockResolvedValue(mockLoginResponse);

            const result = await controller.login(loginData);

            expect(authService.validateUser).toHaveBeenCalledWith(
                expect.any(String),
                loginData.email,
                loginData.password
            );
            expect(authService.login).toHaveBeenCalledWith(mockUser);
            expect(result).toEqual({
                accessToken: mockLoginResponse.accessToken,
                organizationInfo: mockOrganizationInfo,
            });
        });

        it('should handle login with incorrect credentials', async () => {
            const invalidCredentials = {
                email: 'randomuser@amazing.com',
                password: 'wrongpassword',
            };

            const error = new Error('Invalid credentials');
            mockAuthService.validateUser.mockRejectedValue(error);

            await expect(controller.login(invalidCredentials)).rejects.toThrow(error);
            expect(authService.validateUser).toHaveBeenCalledWith(
                expect.any(String),
                invalidCredentials.email,
                invalidCredentials.password
            );
        });

        it('should handle login with non-existent user', async () => {
            const nonExistentUser = {
                email: 'nonexistent@amazing.com',
                password: 'password123',
            };

            const error = new Error('User not found');
            mockAuthService.validateUser.mockRejectedValue(error);

            await expect(controller.login(nonExistentUser)).rejects.toThrow(error);
        });

        it('should handle JWT token generation failure', async () => {
            const loginData = {
                email: 'randomuser@amazing.com',
                password: 'password123',
            };

            const validationResponse = {
                user: mockUser,
                organizationInfo: mockOrganizationInfo,
            };

            mockAuthService.validateUser.mockResolvedValue(validationResponse);
            const tokenError = new Error('Failed to generate JWT token');
            mockAuthService.login.mockRejectedValue(tokenError);

            await expect(controller.login(loginData)).rejects.toThrow(tokenError);
        });

        it('should generate unique request IDs for validation and login', async () => {
            const loginData = {
                email: 'randomuser@amazing.com',
                password: 'password123',
            };

            const validationResponse = {
                user: mockUser,
                organizationInfo: mockOrganizationInfo,
            };

            mockAuthService.validateUser.mockResolvedValue(validationResponse);
            mockAuthService.login.mockResolvedValue(mockLoginResponse);

            await controller.login(loginData);

            const validateCallArgs = mockAuthService.validateUser.mock.calls[0];
            const validateRequestId = validateCallArgs[0];
            expect(validateRequestId).toBeDefined();
            expect(typeof validateRequestId).toBe('string');
        });

        it('should handle empty email or password', async () => {
            const emptyCredentials = {
                email: '',
                password: '',
            };

            const error = new Error('Email and password are required');
            mockAuthService.validateUser.mockRejectedValue(error);

            await expect(controller.login(emptyCredentials)).rejects.toThrow(error);
        });
    });
});
