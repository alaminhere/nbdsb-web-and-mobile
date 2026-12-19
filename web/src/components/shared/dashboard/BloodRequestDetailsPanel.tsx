"use client";

import type { ReactNode } from "react";
import { Phone } from "lucide-react";
import { BloodRequestById } from "@/types/bloodRequest.types";
import DetailsModel from "./DetailsModel";
import BloodGroupBadge from "@/components/shared/dashboard/BloodGroupBadge";
import RequestStatusBadge from "@/components/shared/dashboard/RequestStatusBadge";
import UserAvatar from "@/components/shared/UserAvatar";
import formatDate from "@/helpers/formatDate";

type Props = {
  request: BloodRequestById | null;
  setRequest: (request: BloodRequestById | null) => void;
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-3 py-3 text-sm">
    <dt className="text-text-muted">{label}</dt>
    <dd className="text-text-primary text-right font-medium">{value}</dd>
  </div>
);

const CallRow = ({
  phone,
  title,
  subtitle,
  leading,
}: {
  phone: string;
  title: string;
  subtitle: string;
  leading: ReactNode;
}) => (
  <li>
    <a
      href={`tel:${phone}`}
      className="flex items-center justify-between gap-3 py-3.5"
    >
      <div className="flex min-w-0 items-center gap-3">
        {leading}
        <div className="min-w-0">
          <p className="text-text-primary line-clamp-1 text-sm font-medium">
            {title}
          </p>
          <p className="p12">{subtitle}</p>
        </div>
      </div>
      <span className="text-text-primary text-sm font-medium">Call</span>
    </a>
  </li>
);

const BloodRequestDetailsPanel = ({ request, setRequest }: Props) => {
  const requester = request?.requester;
  const bags = request
    ? `${request.unitsNeeded} ${Number(request.unitsNeeded) === 1 ? "bag" : "bags"}`
    : "";

  return (
    <DetailsModel
      label="Request Details"
      onClose={() => setRequest(null)}
      open={!!request}
    >
      {request && (
        <div className="p-6">
          {/* top */}
          <div className="flex items-center gap-3.5">
            <BloodGroupBadge bloodGroup={request.bloodGroup} size="lg" />
            <div className="min-w-0">
              <h3 className="line-clamp-2 text-lg">{request.patientName}</h3>
              <p className="p12 mt-0.5">{request.hospitalName}</p>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap gap-2">
            <RequestStatusBadge
              label={request.urgency}
              variant={request.urgency}
            />
            <RequestStatusBadge
              label={request.status}
              variant={request.status}
            />
          </div>

          {/* rows */}
          <dl className="divide-border border-border mt-5 divide-y border-y">
            <Row label="Units needed" value={bags} />
            <Row
              label="Needed by"
              value={
                request.neededDate
                  ? formatDate(request.neededDate)
                  : "Not specified"
              }
            />
            <Row
              label="Location"
              value={`${request.district} · ${request.division}`}
            />
            <Row label="Posted" value={formatDate(request.createdAt)} />
          </dl>

          {/* details */}
          {request.details && (
            <div className="mt-6">
              <p className="text-accent p12 uppercase">About this request</p>
              <p className="p15 mt-2 whitespace-pre-line">{request.details}</p>
            </div>
          )}

          {/* contact */}
          {(request.contactPhone || requester?.phone) && (
            <div className="mt-6">
              <p className="text-accent p12 uppercase">Contact</p>

              <ul className="divide-border border-border mt-2 divide-y border-y">
                {request.contactPhone && (
                  <CallRow
                    phone={request.contactPhone}
                    title={request.contactPhone}
                    subtitle="Contact phone"
                    leading={
                      <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-[10px]">
                        <Phone size={18} />
                      </span>
                    }
                  />
                )}

                {requester?.phone && (
                  <CallRow
                    phone={requester.phone}
                    title={requester.name}
                    subtitle={`Requester · ${requester.phone}`}
                    leading={
                      <UserAvatar
                        name={requester.name}
                        avatar={requester.avatar}
                        size={36}
                      />
                    }
                  />
                )}
              </ul>
            </div>
          )}
        </div>
      )}
    </DetailsModel>
  );
};

export default BloodRequestDetailsPanel;
