import { BloodGroup, ImageAsset, UserRole, UserStatus } from "./index.types";

export type ApiRes<T = unknown> = {
  success: boolean;
  message: string;
  data?: T;
};
export interface SignUpFormType {
  name: string;
  email: string;
  phone: string;

  password: string;
  confirmPassword: string;
  agree: boolean;
}


export interface SignInFormType {
  identifier: string;
  password: string;
}
export interface ResetPasswordFormType {
  password: string;
  confirmPassword: string;
}


export interface UpdatePassword {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// get me
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: ImageAsset | null;
  role: UserRole;
  status: UserStatus;
  bloodGroup: BloodGroup;
  isAvailable: boolean;
};
