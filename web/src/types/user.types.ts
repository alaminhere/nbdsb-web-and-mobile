import { District, Division } from "@/constants/locations";
import {
  BloodGroup,
  Gender,
  ImageAsset,
  UserRole,
  UserStatus,
} from "./index.types";

// global user, exmple full user detls  => statric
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
  role?: string;
  status: UserStatus;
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

// PATCH only admin access
export type UpdateUserStatus = {
  id: string;
  status: UserStatus;
  role: UserRole;
};

// donar page er donor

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

export type DonorsByFilterApiRes = {
  message: string;
  success: boolean;
  data: {
    donors: Donor[];
    totalPage: number;
    totalItems: number;
    currentPage: number;
  };
};

// single donor page
export type SingleDonor = {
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

export type DonorByIdApiRes = {
  message: string;
  success: boolean;
  data: {
    donor: SingleDonor;
  };
};
export type DonorByIdApiQry = {
  id: string;
};
