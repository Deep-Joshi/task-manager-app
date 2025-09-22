import { Injectable, Logger } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import {
    Organization,
    Permission,
    PermissionAction,
    PermissionResource,
    Role,
    RoleType,
    Task,
    TaskCategory,
    TaskStatus,
    User,
} from '@secure-task-manager-app/data';

@Injectable()
export class SeedService {
    private readonly logger = new Logger(SeedService.name);

    public constructor(private dataSource: DataSource) {}

    /*
     * Runs on application startup and preloads the database with the seed data
     * It checks for the seed data every time to avoid populating the database again if the data is already present
     */
    public async seed(): Promise<void> {
        const [
            userRepository,
            organizationRepository,
            taskRepository,
            roleRepository,
            permissionRepository,
        ] = [
            this.dataSource.getRepository(User),
            this.dataSource.getRepository(Organization),
            this.dataSource.getRepository(Task),
            this.dataSource.getRepository(Role),
            this.dataSource.getRepository(Permission),
        ];
        await this.seedRolesAndPermissions(roleRepository, permissionRepository);
        await this.seedOrganizations(organizationRepository);
        await this.seedUsers(userRepository, roleRepository, organizationRepository);
        await this.seedTasks(taskRepository, organizationRepository);
    }

    private async seedRolesAndPermissions(
        roleRepository: Repository<Role>,
        permissionRepository: Repository<Permission>
    ): Promise<void> {
        const existingRoles = await roleRepository.count();
        if (existingRoles > 0) {
            this.logger.log('Roles already seeded.');
            return;
        }

        const roles: Role[] = Object.values(RoleType).map((name) =>
            roleRepository.create({ name })
        );
        await roleRepository.save(roles);

        const roleMap = await roleRepository.find();

        const permissions: Permission[] = [];

        for (const role of roleMap) {
            switch (role.name) {
                case RoleType.ADMINISTRATOR:
                    permissions.push(
                        ...[
                            PermissionAction.CREATE,
                            PermissionAction.READ,
                            PermissionAction.UPDATE,
                            PermissionAction.DELETE,
                        ].map((action) =>
                            permissionRepository.create({
                                action,
                                resource: PermissionResource.TASK,
                                roleId: role.id,
                            })
                        )
                    );
                    break;

                case RoleType.MANAGER:
                    permissions.push(
                        ...[
                            PermissionAction.CREATE,
                            PermissionAction.READ,
                            PermissionAction.UPDATE,
                        ].map((action) =>
                            permissionRepository.create({
                                action,
                                resource: PermissionResource.TASK,
                                roleId: role.id,
                            })
                        )
                    );
                    break;

                case RoleType.DEVELOPER:
                    permissions.push(
                        permissionRepository.create({
                            action: PermissionAction.READ,
                            resource: PermissionResource.TASK,
                            roleId: role.id,
                        })
                    );
                    break;
            }
        }

        await permissionRepository.save(permissions);
        this.logger.log('Seeded roles and task-specific permissions.');
    }

    private async seedOrganizations(
        organizationRepository: Repository<Organization>
    ): Promise<void> {
        const parentName = 'Amazing Corporation';
        const childName = 'Less Amazing Corporation';

        const existingParent = await organizationRepository.findOne({
            where: { name: parentName },
        });
        const existingChild = await organizationRepository.findOne({ where: { name: childName } });

        if (existingParent && existingChild) {
            this.logger.log('Organizations already seeded.');
            return;
        }

        let parentOrg = existingParent;
        if (!parentOrg) {
            parentOrg = organizationRepository.create({ name: parentName });
            parentOrg = await organizationRepository.save(parentOrg);
            this.logger.log(`Created parent organization: ${parentOrg.name}`);
        }

        if (!existingChild) {
            const childOrg = organizationRepository.create({
                name: childName,
                parentOrgId: parentOrg.id,
            });
            await organizationRepository.save(childOrg);
            this.logger.log(`Created child organization: ${childName}`);
        }
    }

    private async seedUsers(
        userRepository: Repository<User>,
        roleRepository: Repository<Role>,
        organizationRepository: Repository<Organization>
    ): Promise<void> {
        const adminExists = await userRepository.findOne({ where: { email: 'admin@amazing.com' } });
        if (adminExists) {
            this.logger.log('Users already seeded.');
            return;
        }

        const [adminRole, managerRole, devRole] = await Promise.all([
            roleRepository.findOneByOrFail({ name: RoleType.ADMINISTRATOR }),
            roleRepository.findOneByOrFail({ name: RoleType.MANAGER }),
            roleRepository.findOneByOrFail({ name: RoleType.DEVELOPER }),
        ]);

        const parentOrg = await organizationRepository.findOneByOrFail({
            name: 'Amazing Corporation',
        });
        const childOrg = await organizationRepository.findOneByOrFail({
            name: 'Less Amazing Corporation',
        });

        const users = [
            userRepository.create({
                email: 'admin@amazing.com',
                password: await bcrypt.hash('admin@123', 10),
                roleId: adminRole.id,
                organizationId: parentOrg.id,
            }),
            userRepository.create({
                email: 'manager@amazing.com',
                password: await bcrypt.hash('manager@123', 10),
                roleId: managerRole.id,
                organizationId: childOrg.id,
            }),
            userRepository.create({
                email: 'dev@amazing.com',
                password: await bcrypt.hash('dev@123', 10),
                roleId: devRole.id,
                organizationId: childOrg.id,
            }),
        ];

        await userRepository.save(users);
        this.logger.log('Seeded admin, manager, and developer users.');
    }

    private async seedTasks(
        taskRepository: Repository<Task>,
        organizationRepository: Repository<Organization>
    ): Promise<void> {
        const existing = await taskRepository.count();
        if (existing > 0) {
            this.logger.log('Tasks already seeded.');
            return;
        }

        const parentOrg = await organizationRepository.findOneByOrFail({
            name: 'Amazing Corporation',
        });
        const childOrg = await organizationRepository.findOneByOrFail({
            name: 'Less Amazing Corporation',
        });

        const tasks = [
            taskRepository.create({
                title: 'Implement OAuth Integration',
                description: 'Allow users to sign in using Google and Microsoft accounts.',
                status: TaskStatus.TODO,
                category: TaskCategory.FEATURE,
                organizationId: parentOrg.id,
            }),
            taskRepository.create({
                title: 'Fix Broken Login Redirect',
                description:
                    'Users are not redirected properly after login. Investigate routing guard.',
                status: TaskStatus.IN_PROGRESS,
                category: TaskCategory.BUG,
                organizationId: childOrg.id,
            }),
        ];

        await taskRepository.save(tasks);
        this.logger.log('Seeded tech-centric tasks for each organization.');
    }
}
