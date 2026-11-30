import type { Permissions, Role } from './permission.types.ts';

declare global {
  namespace Express {
    interface Locals {
      userId: string;
      sessionId?: string;
      role: Role;
      permissions?: Permissions;
      deviceId?: string;
    }
  }
}
export {};
