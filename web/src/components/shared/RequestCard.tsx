import {
  BLOOD_GROUP_LABEL,
  BloodGroup,
  RequestStatus,
  Urgency,
} from "@/types/index.types";
import Card from "../ui/card";
import RequestStatusBadge from "./dashboard/RequestStatusBadge";
import Button from "../ui/button";
import Link from "next/link";
import BloodHeart from "../ui/BloodHeart";
import formatDate from "@/helpers/formatDate";
import { MapPinIcon, CalendarDays, Droplets, Building2 } from "lucide-react";
import { District, Division } from "@/constants/locations";

interface RequestCardProps {
  id: string;
  bloodGroup: BloodGroup;
  division: Division | null;
  district: District | null;
  urgency: Urgency;
  status: RequestStatus;
  patientName: string;
  hospitalName: string;
  unitsNeeded: number | string;
  neededDate: string | null;
  onViewDetails?: () => void;
}

const RequestCard = ({
  id,
  bloodGroup,
  urgency,
  division,
  district,
  patientName,
  hospitalName,
  unitsNeeded,
  neededDate,
  status,
}: RequestCardProps) => {
  const location = [district, division].filter(Boolean).join(", ");

  return (
    <Card>
      <div className="group flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {status?.trim() === "completed" ? (
              <RequestStatusBadge label="completed" variant="completed" />
            ) : (
              <RequestStatusBadge label={urgency} variant={urgency} />
            )}

            <p className="text-text-muted mt-4 text-xs">Patient</p>
            <h4 className="text-text-primary mt-1 truncate text-xl font-bold">
              {patientName}
            </h4>
          </div>

          <div className="border-primary text-primary flex size-14 shrink-0 items-center justify-center rounded-full border-2 text-lg font-bold">
            {BLOOD_GROUP_LABEL[bloodGroup]}
          </div>
        </div>

        {/* Request Details */}
        <div className="border-border mt-5 border-y">
          <div className="flex items-start justify-between gap-4 py-3 text-sm">
            <span className="text-text-muted flex shrink-0 items-center gap-1.5">
              <Building2 size={14} />
              Hospital
            </span>
            <span className="text-text-primary text-right font-semibold">
              {hospitalName}
            </span>
          </div>

          {location && (
            <div className="border-border flex items-start justify-between gap-4 border-t py-3 text-sm">
              <span className="text-text-muted flex shrink-0 items-center gap-1.5">
                <MapPinIcon size={14} />
                Location
              </span>
              <span className="text-text-primary text-right font-semibold capitalize">
                {location}
              </span>
            </div>
          )}

          <div className="border-border flex items-center justify-between gap-4 border-t py-3 text-sm">
            <span className="text-text-muted flex shrink-0 items-center gap-1.5">
              <Droplets size={14} />
              Units needed
            </span>
            <span className="text-text-primary font-semibold">
              {unitsNeeded} bags
            </span>
          </div>

          <div className="border-border flex items-center justify-between gap-4 border-t py-3 text-sm">
            <span className="text-text-muted flex shrink-0 items-center gap-1.5">
              <CalendarDays size={14} />
              Needed by
            </span>
            <span className="text-text-primary font-semibold">
              {formatDate(neededDate ?? undefined)}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5">
          <Link href={`/blood-requests/${id}`}>
            <Button
              type="button"
              size="sm"
              className="w-full"
              variant={urgency === "critical" ? "primary" : "secondary"}
            >
              View Details
              <BloodHeart />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
};

export default RequestCard;
