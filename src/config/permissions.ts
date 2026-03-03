import { UserRole } from '@prisma/client';

export enum Permission {
  // Campaign
  CAMPAIGN_VIEW = 'campaign:view',
  CAMPAIGN_APPROVE = 'campaign:approve',
  CAMPAIGN_SUSPEND = 'campaign:suspend',
  CAMPAIGN_DELETE = 'campaign:delete',

  // User
  USER_VIEW = 'user:view',
  USER_SUSPEND = 'user:suspend',
  USER_MANAGE_CLIENTS = 'user:manage_clients',
  USER_MANAGE_ADMINS = 'user:manage_admins',

  // System
  SYSTEM_CONFIG_VIEW = 'system:config_view',
  SYSTEM_CONFIG_EDIT = 'system:config_edit',
  SYSTEM_PAYMENT_CONFIG = 'system:payment_config',
  SYSTEM_AUDIT_LOG_VIEW = 'system:audit_log_view',
}

export const RolePermissions: Record<UserRole, Permission[]> = {
  [UserRole.SUPERADMIN]: Object.values(Permission),
  
  [UserRole.ADMIN]: [
    Permission.CAMPAIGN_VIEW,
    Permission.CAMPAIGN_APPROVE,
    Permission.CAMPAIGN_SUSPEND,
    Permission.USER_VIEW,
    Permission.USER_SUSPEND,
    Permission.USER_MANAGE_CLIENTS,
  ],
  
  [UserRole.FUNDRAISER]: [
    Permission.CAMPAIGN_VIEW, // Can view its own
  ],
  
  [UserRole.DONOR]: [
    // Standard donor doesn't need admin permissions
  ],
};
