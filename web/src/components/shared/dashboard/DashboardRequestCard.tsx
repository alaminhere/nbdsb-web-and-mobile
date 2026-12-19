"use client";

import { useState } from "react";
import { History, Pencil } from "lucide-react";
import Button from "@/components/ui/button";
import formatDate from "@/helpers/formatDate";
import { BloodRequestById } from "@/types/bloodRequest.types";
import MenuItem from "../../layout/dashboard/MenuItem";
import ActionMenu from "./ActionMenu";
import BloodGroupBadge from "./BloodGroupBadge";
import BloodRequestDetailsPanel from "./BloodRequestDetailsPanel";
import RequestStatusBadge from "./RequestStatusBadge";
import CreateBloodRequestForm from "../form/CreateBloodReqForm";
import RequestStatusMenu from "./RequestStatusMenu";

const DashboardRequestCard = ({ item }: { item: BloodRequestById }) => {
  const [isUpdate, setIsUpdate] = useState(false);
  const [request, setRequest] = useState<BloodRequestById | null>(null);
  const bags = `${item.unitsNeeded} ${Number(item.unitsNeeded) === 1 ? "bag" : "bags"}`;

  return (
    <>
      <BloodRequestDetailsPanel request={request} setRequest={setRequest} />
      <CreateBloodRequestForm
        open={isUpdate}
        setOpen={setIsUpdate}
        bloodRequest={item}
      />
      <div className="border-border border-b py-4 last:border-b-0">
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-3 md:grid-cols-[auto_1fr_auto_auto_auto] md:gap-x-4">
          {/* blood group */}
          <BloodGroupBadge
            bloodGroup={item.bloodGroup}
            className="col-start-1 row-start-1"
          />

          {/* info */}
          <div className="col-start-2 row-start-1 min-w-0">
            <h4 className="line-clamp-1">{item.patientName}</h4>
            <p className="p12 mt-0.5 line-clamp-2">
              {item.hospitalName} · {item.district} · {bags}
              {item.neededDate ? ` · ${formatDate(item.neededDate)}` : ""}
            </p>
          </div>

          {/* status */}
          <div className="col-start-2 row-start-2 md:col-start-3 md:row-start-1">
            <RequestStatusBadge
              label={item.urgency}
              variant={item.urgency}
              className=""
            />
            <RequestStatusBadge
              label={item.status}
              variant={item.status}
              className="ml-3"
            />
          </div>

          {/* view details */}
          <Button
            onClick={() => setRequest(item)}
            variant="secondary"
            size="sm"
            className="text-text-muted col-span-3 row-start-3 mt-3 w-full border-0! text-sm md:col-span-1 md:col-start-4 md:row-start-1 md:mt-0 md:w-auto"
          >
            View details
          </Button>

          {/* dot menu */}
          <div className="col-start-3 row-start-1 md:col-start-5">
            <ActionMenu>
              <MenuItem
                icon={<Pencil size={15} />}
                label="Update"
                className="rounded-none! px-4 py-2! text-sm!"
                onClick={() => setIsUpdate(!isUpdate)}
              />

              <MenuItem
                icon={<History size={15} />}
                label="View details"
                className="rounded-none! px-4 py-2! text-sm!"
                onClick={() => setRequest(item)}
              />
              <RequestStatusMenu id={item.id} status={item.status} />
            </ActionMenu>
          </div>
        </div>
      </div>
    </>
  );
};

export default DashboardRequestCard;
