import { PermissionAction, PermissionResource, Permission } from '@secure-task-manager-app/data';

export function hasPermission(
    existingUserPermissions: Permission[],
    action: PermissionAction,
    resource: PermissionResource
): boolean {
    if (!existingUserPermissions) return false;

    return existingUserPermissions.some(
        (perm) => perm.action === action && perm.resource === resource
    );
}
