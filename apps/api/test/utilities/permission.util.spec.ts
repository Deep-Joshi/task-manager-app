import { hasPermission } from '../../src/app/utilities/permission.util';
import { Permission, PermissionAction, PermissionResource } from '@secure-task-manager-app/data';

describe('PermissionUtil', () => {
    describe('hasPermission', () => {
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
                action: PermissionAction.READ,
                resource: PermissionResource.LOG,
                roleId: 1,
                role: {} as any,
            },
        ];

        it('should return true when user has the required permission', () => {
            const result = hasPermission(
                mockPermissions,
                PermissionAction.CREATE,
                PermissionResource.TASK
            );

            expect(result).toBe(true);
        });

        it('should return true for READ permission on TASK resource', () => {
            const result = hasPermission(
                mockPermissions,
                PermissionAction.READ,
                PermissionResource.TASK
            );

            expect(result).toBe(true);
        });

        it('should return true for UPDATE permission on TASK resource', () => {
            const result = hasPermission(
                mockPermissions,
                PermissionAction.UPDATE,
                PermissionResource.TASK
            );

            expect(result).toBe(true);
        });

        it('should return true for READ permission on LOG resource', () => {
            const result = hasPermission(
                mockPermissions,
                PermissionAction.READ,
                PermissionResource.LOG
            );

            expect(result).toBe(true);
        });

        it('should return false when user lacks the required permission', () => {
            const result = hasPermission(
                mockPermissions,
                PermissionAction.DELETE,
                PermissionResource.TASK
            );

            expect(result).toBe(false);
        });

        it('should return false when user lacks permission for different resource', () => {
            const result = hasPermission(
                mockPermissions,
                PermissionAction.CREATE,
                PermissionResource.USER
            );

            expect(result).toBe(false);
        });

        it('should return false when user lacks permission for different action', () => {
            const result = hasPermission(
                mockPermissions,
                PermissionAction.DELETE,
                PermissionResource.LOG
            );

            expect(result).toBe(false);
        });

        it('should return false when permissions array is null', () => {
            const result = hasPermission(
                null as any,
                PermissionAction.READ,
                PermissionResource.TASK
            );

            expect(result).toBe(false);
        });

        it('should return false when permissions array is undefined', () => {
            const result = hasPermission(
                undefined as any,
                PermissionAction.READ,
                PermissionResource.TASK
            );

            expect(result).toBe(false);
        });

        it('should return false when permissions array is empty', () => {
            const result = hasPermission([], PermissionAction.READ, PermissionResource.TASK);

            expect(result).toBe(false);
        });

        it('should handle permissions with multiple actions on same resource', () => {
            const multipleActionPermissions: Permission[] = [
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

            expect(
                hasPermission(
                    multipleActionPermissions,
                    PermissionAction.CREATE,
                    PermissionResource.TASK
                )
            ).toBe(true);
            expect(
                hasPermission(
                    multipleActionPermissions,
                    PermissionAction.READ,
                    PermissionResource.TASK
                )
            ).toBe(true);
            expect(
                hasPermission(
                    multipleActionPermissions,
                    PermissionAction.UPDATE,
                    PermissionResource.TASK
                )
            ).toBe(true);
            expect(
                hasPermission(
                    multipleActionPermissions,
                    PermissionAction.DELETE,
                    PermissionResource.TASK
                )
            ).toBe(true);
        });

        it('should handle permissions with same action on different resources', () => {
            const multipleResourcePermissions: Permission[] = [
                {
                    id: 1,
                    action: PermissionAction.READ,
                    resource: PermissionResource.TASK,
                    roleId: 1,
                    role: {} as any,
                },
                {
                    id: 2,
                    action: PermissionAction.READ,
                    resource: PermissionResource.LOG,
                    roleId: 1,
                    role: {} as any,
                },
                {
                    id: 3,
                    action: PermissionAction.READ,
                    resource: PermissionResource.USER,
                    roleId: 1,
                    role: {} as any,
                },
            ];

            expect(
                hasPermission(
                    multipleResourcePermissions,
                    PermissionAction.READ,
                    PermissionResource.TASK
                )
            ).toBe(true);
            expect(
                hasPermission(
                    multipleResourcePermissions,
                    PermissionAction.READ,
                    PermissionResource.LOG
                )
            ).toBe(true);
            expect(
                hasPermission(
                    multipleResourcePermissions,
                    PermissionAction.READ,
                    PermissionResource.USER
                )
            ).toBe(true);
            expect(
                hasPermission(
                    multipleResourcePermissions,
                    PermissionAction.READ,
                    PermissionResource.ORGANIZATION
                )
            ).toBe(false);
        });

        it('should handle case sensitivity correctly', () => {
            const caseSensitivePermissions: Permission[] = [
                {
                    id: 1,
                    action: PermissionAction.CREATE,
                    resource: PermissionResource.TASK,
                    roleId: 1,
                    role: {} as any,
                },
            ];

            // These should all return false due to case sensitivity
            expect(
                hasPermission(caseSensitivePermissions, 'create' as any, PermissionResource.TASK)
            ).toBe(false);
            expect(
                hasPermission(caseSensitivePermissions, PermissionAction.CREATE, 'task' as any)
            ).toBe(false);
        });

        it('should handle large permission arrays efficiently', () => {
            const largePermissionArray: Permission[] = Array.from({ length: 1000 }, (_, index) => ({
                id: index + 1,
                action: PermissionAction.READ,
                resource: PermissionResource.TASK,
                roleId: 1,
                role: {} as any,
            }));

            // Add the target permission at the end
            largePermissionArray.push({
                id: 1001,
                action: PermissionAction.CREATE,
                resource: PermissionResource.USER,
                roleId: 1,
                role: {} as any,
            });

            const result = hasPermission(
                largePermissionArray,
                PermissionAction.CREATE,
                PermissionResource.USER
            );

            expect(result).toBe(true);
        });

        it('should handle permissions with different role IDs', () => {
            const multiRolePermissions: Permission[] = [
                {
                    id: 1,
                    action: PermissionAction.READ,
                    resource: PermissionResource.TASK,
                    roleId: 1,
                    role: {} as any,
                },
                {
                    id: 2,
                    action: PermissionAction.READ,
                    resource: PermissionResource.TASK,
                    roleId: 2,
                    role: {} as any,
                },
                {
                    id: 3,
                    action: PermissionAction.CREATE,
                    resource: PermissionResource.TASK,
                    roleId: 3,
                    role: {} as any,
                },
            ];

            // Should find permission regardless of role ID
            expect(
                hasPermission(multiRolePermissions, PermissionAction.READ, PermissionResource.TASK)
            ).toBe(true);
            expect(
                hasPermission(
                    multiRolePermissions,
                    PermissionAction.CREATE,
                    PermissionResource.TASK
                )
            ).toBe(true);
        });
    });
});
