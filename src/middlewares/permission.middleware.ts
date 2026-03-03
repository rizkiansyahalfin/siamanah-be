import { NextFunction, Request, Response } from 'express';
import { Permission, RolePermissions } from '../config/permissions';
import { UserRole } from '@prisma/client';

export const requirePermission = (requiredPermission: Permission) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // We assume authentication middleware has run and `req.user` is defined
    const userRole = req.user?.role as UserRole;

    if (!userRole) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized - Role missing'
      });
    }

    const userPermissions = RolePermissions[userRole] || [];

    if (!userPermissions.includes(requiredPermission)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden - Requires '${requiredPermission}' permission`
      });
    }

    next();
  };
};
