import type { Request, Response, NextFunction } from 'express';
import type {
  PermissionAction,
  PermissionModule,
} from '../types/permission.types.js';
import ApiError from '../helpers/apiError.js';
import { permissions } from '../config/permissionConfig.js';

const authorization = (module: PermissionModule, action: PermissionAction) => {
  return (_req: Request, res: Response, next: NextFunction) => {
    const role = res.locals.role;
    if (!role) {
      throw new ApiError(401, 'Authentication required!');
    }

    const rolePermissions = permissions.find(p => p.role === role);
    const allowed = rolePermissions?.permissions?.[module]?.[action];
    if (!allowed) throw new ApiError(403, 'Forbidden');

    next();
  };
};

export default authorization;
