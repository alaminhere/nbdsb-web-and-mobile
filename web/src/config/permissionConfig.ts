import { PermissionResponse, Role } from "@/types/permission.types";

export const permissions: PermissionResponse[] = [
  {
    role: "moderator",
    permissions: {
      overview: { view: true },
      pending: { view: true },
      users: { view: true },
      bloodRequests: { view: true, approval: true },
      donations: { view: true, create: true, edit: true },
      campaigns: { view: true, create: true, edit: true, delete: true },
      settings: { view: true },
    },
  },

  {
    role: "admin",
    permissions: {
      overview: { view: true },
      users: { view: true, edit: true },
      bloodRequests: { view: true, edit: true, delete: true, approval: true },
      donations: { view: true, create: true, edit: true, delete: true },
      campaigns: { view: true, create: true, edit: true, delete: true },
      settings: { view: true },
    },
  },

  {
    role: "superAdmin",
    permissions: {
      pending: { view: true },
      users: { view: true, create: true, edit: true, delete: true },
      bloodRequests: { view: true, edit: true, delete: true, approval: true },
      donations: { view: true, create: true, edit: true, delete: true },
      campaigns: { view: true, create: true, edit: true, delete: true },
      settings: { view: true, edit: true },
    },
  },
];

export const getPermissionsByRole = (role: Role): PermissionResponse => {
  return (
    permissions.find((p) => p.role === role) ?? {
      role,
      permissions: {},
    }
  );
};
