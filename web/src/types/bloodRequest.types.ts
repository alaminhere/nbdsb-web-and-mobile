import { District, Division } from "@/constants/locations";
import {
  ApiRes,
  BloodGroup,
  ImageAsset,
  RequestStatus,
  Urgency,
} from "./index.types";

// blood request page
type BloodRequestBase = {
  patientName: string;
  bloodGroup: BloodGroup;
  unitsNeeded: number;
  hospitalName: string;
  division: Division | null;
  district: District | null;
  urgency: Urgency;
  neededDate: string | null;
};

export type BloodFilterQry = {
  urgency?: Urgency;
  group?: BloodGroup;
  division?: Division;
  district?: District;
  page?: number;
  limit?: number;
};
export type AdminBloodRequestsQry = BloodFilterQry & {
  status?: RequestStatus;
};

export type BloodRequest = BloodRequestBase & {
  id: string;
  status: RequestStatus;
};

export type BloodFilterRes = ApiRes<{
  requests: BloodRequest[];
  totalPage: number;
  totalItems: number;
  currentPage: number;
}>;

export type adminBloodRequest = BloodRequest & {
  createdAt: string;
  requester: {
    id: string;
    name: string;
    avatar: ImageAsset | null;
    phone: string;
  };
};
export type adminBloodFilterRes = ApiRes<{
  requests: adminBloodRequest[];
  totalPage: number;
  totalItems: number;
  currentPage: number;
}>;

export type BloodRequestById = BloodRequestBase & {
  id: string;
  requester: {
    id: string;
    name: string;
    avatar: ImageAsset | null;
    phone: string;
  };
  contactPhone: string;
  details: string | null;
  status: RequestStatus;
  createdAt: string;
};

export type BloodReqByIdApiRes = ApiRes<{
  request: BloodRequestById;
}>;

export type CreateBloodReq = BloodRequestBase & {
  contactPhone: string;
  details: string | null;
};

export type UpdateBloodReq = {
  id: string;
} & Partial<CreateBloodReq>;

export type MyBloodRequestsQuery = BloodFilterQry & {
  status?: RequestStatus;
};

export type MyBloodRequestsApiRes = ApiRes<{
  requests: BloodRequestById[];
  totalPage: number;
  totalItems: number;
  currentPage: number;
}>;

export type BloodReqApprovalReq = {
  id: string;
  status: RequestStatus;
  reason?: string;
};

export type cancelMyBloodRequestReq = {
  id: string;
  status: "completed" | "cancelled";
};
