import { getPermissionsByRole } from "@/config/permissionConfig";
import { useGetMeQuery } from "@/redux/feature/authApi";
import { PermissionAction, PermissionModule } from "@/types/permission.types";

const useCurrentUserContext = () => {
  const { data, isLoading, isError } = useGetMeQuery();

  const user = data?.data;
  const role = user?.role ?? "user";
  const isAdmin = Boolean(role) && role !== "user";

  const { permissions } = getPermissionsByRole(role);
  const can = (module: PermissionModule, action: PermissionAction): boolean => {
    return permissions[module]?.[action] === true;
  };

  return {
    user: user || null,
    permissions,
    can,
    role: user?.role,
    isAdmin: isAdmin,
    error: isError,
    isLoading: isLoading,
  };
};

export default useCurrentUserContext;
