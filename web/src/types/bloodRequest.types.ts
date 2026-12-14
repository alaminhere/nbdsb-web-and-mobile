import { District, Division } from "@/constants/locations";
import { BloodGroup, ImageAsset, RequestStatus, Urgency } from "./index.types";

// blood request page

export type BloodFilterQry = {
  urgency?: Urgency;
  group?: BloodGroup;
  division?: Division;
  district?: District;
  page?: number;
  limit?: number;
};

export type BloodRequest = {
  id: string;
  requester: {
    id: string;
    name: string;
    avatar: ImageAsset | null;
    isAvailable: boolean;
    phone: string;
  };
  patientName: string;
  bloodGroup: BloodGroup;
  unitsNeeded: number;
  hospitalName: string;
  division: string | null;
  district: string | null;
  urgency: Urgency;
  neededDate: string | null;
};

export type BloodFilterRes = {
  message: string;
  success: boolean;
  data: {
    requests: BloodRequest[];
    totalPage: number;
    totalItems: number;
    currentPage: number;
  };
};

// single blood request
export type BloodRequestById = {
  id: string;
  requester: {
    id: string;
    name: string;
    avatar: ImageAsset | null;
    phone: string;
  };
  patientName: string;
  bloodGroup: BloodGroup;
  unitsNeeded: number;
  hospitalName: string;
  division: string | null;
  district: string | null;
  contactPhone: string;
  details: string | null;
  urgency: Urgency;
  neededDate: string | null;
  status: RequestStatus;
  createdAt: string;
};
export type BloodReqByIdApiQry = {
  id: string;
};

export type BloodReqByIdApiRes = {
  message: string;
  success: boolean;
  data: {
    request: BloodRequestById;
  };
};
export type ApiRes = {
  message: string;
  success: boolean;
};

export type CreateBloodReq = {
  patientName: string;
  bloodGroup: BloodGroup;
  unitsNeeded: number;
  hospitalName: string;
  division: string;
  district: string;
  contactPhone: string;
  details: string | null;
  urgency: Urgency;
  neededDate: string | null;
};

export type UpdateBloodReq = {
  id: string;
  patientName?: string;
  bloodGroup?: BloodGroup;
  unitsNeeded?: number;
  hospitalName?: string;
  division?: string | null;
  district?: string | null;
  contactPhone?: string;
  details?: string | null;
  urgency?: Urgency;
  neededDate?: string | null;
  status?: RequestStatus;
};
export type BloodReqApprovalReq = {
  id: string;
  status: RequestStatus;
};
