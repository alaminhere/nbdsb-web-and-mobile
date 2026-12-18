export type Role = "user" | "moderator" | "admin" | "superAdmin";

export type PermissionAction =
  "view" | "create" | "edit" | "delete" | "approval";

export type PermissionModule =
  | "overview"
  | "pending"
  | "users"
  | "bloodRequests"
  | "donations"
  | "campaigns"
  | "settings";

export type ModulePermissions = Partial<Record<PermissionAction, boolean>>;

export type Permissions = Partial<Record<PermissionModule, ModulePermissions>>;

export interface PermissionResponse {
  role: Role;
  permissions: Permissions;
}
