import { District, Division } from "@/constants/locations";
import {
  ApiRes,
  BloodGroup,
  Gender,
  ImageAsset,
  UserRole,
  UserStatus,
} from "./index.types";

// global user, example full user details  => static
export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: Gender | null;
  about: string | null;
  bloodGroup: BloodGroup;
  division: string | null;
  district: string | null;
  avatar: ImageAsset | null;
  lastDonationDate: string | null;
  isAvailable: boolean;
  donationCount: string | null;
  createdAt: string;

  status: UserStatus;
  role: UserRole;
  updatedAt: string;
};

// GET / PATCH /users/me/profile
export type MyProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: ImageAsset | null;
  role: string;
  status: UserStatus;
};

export type UpdateProfileReq = {
  name: string;
  email: string;
  phone: string;
  avatar: ImageAsset | null;
};

// PATCH /users/me/password
export type UpdatePasswordReq = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

// GET- PATCH /users/me/notification-settings
export type NotificationSettings = {
  pushEnabled: boolean;
};

// GET / PATCH /users/me/donor-profile
export type DonorProfile = {
  id: string;
  gender: Gender | null;
  about: string | null;
  bloodGroup: BloodGroup;
  division: string | null;
  district: string | null;
  donationCount: number | null;
  lastDonationDate: string | null;
  isAvailable: boolean;
  createdAt?: string;
};

type DonorProfileInput = {
  gender?: Gender | null;
  about?: string | null;
  bloodGroup: BloodGroup;
  division?: string | null;
  district?: string | null;
  donationCount?: number | null;
  lastDonationDate?: string | null;
  isAvailable?: boolean;
};

export type CreateDonorProfileReq = DonorProfileInput;
export type UpdateDonorProfileReq = Partial<DonorProfileInput>;

// PATCH only admin access
export type UpdateUserStatus = {
  id: string;
  status: UserStatus;
  role: UserRole;
};

//=================== donar page er donor===================
export type DonorsByQueryApiQry = {
  group?: BloodGroup;
  name?: string;
  division?: Division;
  district?: District;
  page?: number;
  limit?: number;
};

export type Donor = {
  id: string;
  userId: string;
  avatar: ImageAsset | null;
  name: string;
  phone: string;
  division: string | null;
  district: string | null;
  bloodGroup: BloodGroup;
  isAvailable: boolean;
  lastDonationDate: string | null;
};

export type DonorsByFilterApiRes = ApiRes<{
  donors: Donor[];
  totalPage: number;
  totalItems: number;
  currentPage: number;
}>;

// ===================single donor page===================
export type DonorById = {
  id: string;
  userId: string;
  name: string;
  phone: string;
  gender: Gender | null;
  about: string | null;
  bloodGroup: BloodGroup;
  division: string | null;
  district: string | null;
  avatar: ImageAsset | null;
  lastDonationDate: string | null;
  donationCount: string | null;
  isAvailable: boolean;
  status: UserStatus;
  role: UserRole;
  createdAt: string;
};

export type DonorByIdApiRes = ApiRes<{
  donor: DonorById;
}>;

export type DonorByIdApiQry = {
  id: string;
};

//======================= admin===================

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: ImageAsset | null;
  role: UserRole;
  status: UserStatus;
  gender: Gender | null;
  about: string | null;
  bloodGroup: BloodGroup | null;
  division: string | null;
  district: string | null;
  donationCount: number;
  lastDonationDate: string | null;
  isAvailable: boolean;
  createdAt: string;
};
export type AdminUsersRes = ApiRes<MyProfile>;

export type AdminUsersQry = {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  status?: UserStatus;
};

export type AdminUserByIdRes = ApiRes<AdminUser>;
