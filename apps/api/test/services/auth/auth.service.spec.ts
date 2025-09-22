import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../../../src/app/services/auth/auth.service';
import { LogService } from '../../../src/app/services/log/log.service';
import { User, Organization, Role, RoleType } from '@secure-task-manager-app/data';
import * as bcrypt from 'bcrypt';

// Mock bcrypt module
jest.mock('bcrypt', () => ({
    hash: jest.fn(),
    compare: jest.fn(),
}));

describe(AuthService.name, () => {
    let service: AuthService;
    let userRepository: any;
    let jwtService: JwtService;
    let logService: LogService;

    const mockUserRepository = {
        findOne: jest.fn(),
        save: jest.fn(),
        create: jest.fn(),
    };

    const mockOrganizationRepository = {
        findOne: jest.fn(),
        find: jest.fn(),
    };

    const mockRoleRepository = {
        findOne: jest.fn(),
    };

    const mockJwtService = {
        sign: jest.fn(),
    };

    const mockConfigService = {
        get: jest.fn(),
    };

    const mockLogService = {
        log: jest.fn(),
    };

    const mockUser: User = {
        id: 1,
        email: 'john.doe@amazing.com',
        password: 'hashedPassword123',
        organizationId: 1,
        roleId: 1,
        organization: {} as any,
        role: {} as any,
    };

    const mockOrganization: Organization = {
        id: 1,
        name: 'Amazing Corp',
        parentOrgId: null,
        users: [],
        tasks: [],
    };

    const mockRole: Role = {
        id: 1,
        name: RoleType.DEVELOPER,
        permissions: [],
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                {
                    provide: getRepositoryToken(User),
                    useValue: mockUserRepository,
                },
                {
                    provide: getRepositoryToken(Organization),
                    useValue: mockOrganizationRepository,
                },
                {
                    provide: getRepositoryToken(Role),
                    useValue: mockRoleRepository,
                },
                {
                    provide: JwtService,
                    useValue: mockJwtService,
                },
                {
                    provide: ConfigService,
                    useValue: mockConfigService,
                },
                {
                    provide: LogService,
                    useValue: mockLogService,
                },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        userRepository = module.get(getRepositoryToken(User));
        jwtService = module.get<JwtService>(JwtService);
        logService = module.get<LogService>(LogService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('register', () => {
        it('should successfully register a new user', async () => {
            const requestId = 'req-123';
            const email = 'newuser@amazing.com';
            const password = 'securePassword123';
            const hashedPassword = 'hashedPassword123';

            const createdUser = {
                id: 1,
                email: email,
                password: hashedPassword,
                organizationId: 4,
                roleId: 1,
                organization: {} as any,
                role: {} as any,
            };

            (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
            mockUserRepository.create.mockReturnValue(createdUser);
            mockUserRepository.save.mockResolvedValue(createdUser);

            const result = await service.register(requestId, email, password);

            expect(bcrypt.hash).toHaveBeenCalledWith(password, 10);
            expect(userRepository.create).toHaveBeenCalledWith({
                email,
                password: hashedPassword,
                organizationId: 4,
            });
            expect(userRepository.save).toHaveBeenCalledWith(createdUser);
            expect(logService.log).toHaveBeenCalled();
            expect(result).toEqual(createdUser);
        });

        it('should throw error when email already exists', async () => {
            const requestId = 'req-123';
            const email = 'existing@amazing.com';
            const password = 'password123';

            (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
            mockUserRepository.create.mockReturnValue({});
            mockUserRepository.save.mockRejectedValue(new Error('Email already exists'));

            await expect(service.register(requestId, email, password)).rejects.toThrow(
                'Could not register user: existing@amazing.com due to an error'
            );
        });

        it('should handle password hashing errors', async () => {
            const requestId = 'req-123';
            const email = 'user@amazing.com';
            const password = 'password123';

            (bcrypt.hash as jest.Mock).mockRejectedValue(new Error('Hashing failed'));

            await expect(service.register(requestId, email, password)).rejects.toThrow(
                'Could not register user: user@amazing.com due to an error'
            );
        });

        it('should handle missing default role', async () => {
            const requestId = 'req-123';
            const email = 'user@amazing.com';
            const password = 'password123';
            const hashedPassword = 'hashedPassword123';

            (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
            mockUserRepository.create.mockReturnValue({});
            mockUserRepository.save.mockRejectedValue(new Error('Default role not found'));

            await expect(service.register(requestId, email, password)).rejects.toThrow(
                'Could not register user: user@amazing.com due to an error'
            );
        });

        it('should handle missing default organization', async () => {
            const requestId = 'req-123';
            const email = 'user@amazing.com';
            const password = 'password123';
            const hashedPassword = 'hashedPassword123';

            (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
            mockUserRepository.create.mockReturnValue({});
            mockUserRepository.save.mockRejectedValue(new Error('Default organization not found'));

            await expect(service.register(requestId, email, password)).rejects.toThrow(
                'Could not register user: user@amazing.com due to an error'
            );
        });
    });

    describe('validateUser', () => {
        it('should successfully validate user credentials', async () => {
            const requestId = 'req-123';
            const email = 'john.doe@amazing.com';
            const password = 'password123';
            const hashedPassword = 'hashedPassword123';

            const userWithRelations = {
                ...mockUser,
                organization: mockOrganization,
                role: mockRole,
            };

            (bcrypt.compare as jest.Mock).mockResolvedValue(true);
            mockUserRepository.findOne.mockResolvedValue(userWithRelations);
            mockOrganizationRepository.find.mockResolvedValue([]);

            const result = await service.validateUser(requestId, email, password);

            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { email },
                relations: ['role', 'organization'],
            });
            expect(bcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
            expect(result.user).toEqual(userWithRelations);
            expect(result.organizationInfo).toEqual([
                { id: mockOrganization.id, name: mockOrganization.name },
            ]);
        });

        it('should throw error for invalid credentials', async () => {
            const requestId = 'req-123';
            const email = 'john.doe@amazing.com';
            const password = 'wrongpassword';

            (bcrypt.compare as jest.Mock).mockResolvedValue(false);
            mockUserRepository.findOne.mockResolvedValue(mockUser);

            await expect(service.validateUser(requestId, email, password)).rejects.toThrow(
                'Could not validate user: john.doe@amazing.com due to an error'
            );
        });

        it('should throw error when user does not exist', async () => {
            const requestId = 'req-123';
            const email = 'nonexistent@amazing.com';
            const password = 'password123';

            mockUserRepository.findOne.mockResolvedValue(null);

            await expect(service.validateUser(requestId, email, password)).rejects.toThrow(
                'Could not validate user: nonexistent@amazing.com due to an error'
            );
        });

        it('should handle bcrypt comparison errors', async () => {
            const requestId = 'req-123';
            const email = 'john.doe@amazing.com';
            const password = 'password123';

            (bcrypt.compare as jest.Mock).mockRejectedValue(new Error('Comparison failed'));
            mockUserRepository.findOne.mockResolvedValue(mockUser);

            await expect(service.validateUser(requestId, email, password)).rejects.toThrow(
                'Could not validate user: john.doe@amazing.com due to an error'
            );
        });
    });

    describe('login', () => {
        it('should successfully generate JWT token for user', async () => {
            const user = mockUser;
            const expectedToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';

            mockJwtService.sign.mockReturnValue(expectedToken);

            const result = await service.login(user);

            expect(jwtService.sign).toHaveBeenCalledWith({ sub: user.id, email: user.email });
            expect(result).toEqual({ accessToken: expectedToken });
        });

        it('should handle JWT signing errors', async () => {
            const user = mockUser;

            mockJwtService.sign.mockImplementation(() => {
                throw new Error('JWT signing failed');
            });

            await expect(service.login(user)).rejects.toThrow('JWT signing failed');
        });
    });
});
