import type { PermissionResponse } from '../types/permission.types.js';

export const permissions: PermissionResponse[] = [
  {
    role: 'moderator',
    permissions: {
      campaigns: { view: true, create: true, edit: true },
      settings: { view: true },
      bloodRequests: { view: true, approval: true },
    },
  },

  {
    role: 'admin',
    permissions: {
      campaigns: { view: true, create: true, edit: true, delete: true },
      settings: { view: true },
      bloodRequests: { view: true, edit: true, delete: true, approval: true },
      donations: { view: true, create: true, edit: true, delete: true },
      users: { view: true, edit: true },
    },
  },

  {
    role: 'superAdmin',
    permissions: {
      campaigns: { view: true, create: true, edit: true, delete: true },
      bloodRequests: { view: true, edit: true, delete: true, approval: true },
      donations: { view: true, create: true, edit: true, delete: true },
      users: { view: true, create: true, edit: true, delete: true },
      settings: { view: true, edit: true },
    },
  },
];
