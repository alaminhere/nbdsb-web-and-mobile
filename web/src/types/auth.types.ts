import { ImageAsset, UserRole, UserStatus } from "./index.types";

export interface SignUpReq {
  name: string;
  email: string;
  phone: string;

  password: string;
  confirmPassword: string;
  agree: boolean;
}

export type VerifyReq = {
  otp: string;
};

export interface SignInReq {
  identifier: string;
  password: string;
}
export type ForgotPasswordReq = {
  email: string;
};

export interface ResetPasswordReq {
  password: string;
  confirmPassword: string;
}

export type GoogleSigninInput = {
  idToken: string;
};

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
};
