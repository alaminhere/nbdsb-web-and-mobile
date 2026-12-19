"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import Card from "@/components/ui/card";
import Select from "@/components/ui/select";
import Button from "../ui/button";
import blood_groups from "@/constants/bloodGroups";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BLOOD_GROUP_LABEL,
  STATUS_OPTIONS,
  URGENCY_OPTIONS,
} from "@/types/index.types";
import { Division, divisionByDistrict } from "@/constants/locations";
import PopupModal from "./dashboard/PopupModal";

const FILTER_KEYS = [
  "urgency",
  "status",
  "group",
  "division",
  "district",
  "page",
];

interface BloodRequestFilterProps {
  showStatus?: boolean;
}

const BloodRequestFilter = ({
  showStatus = false,
}: BloodRequestFilterProps) => {
  const pathName = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const currentGroup = searchParams.get("group")?.toLowerCase();
  const currentUrgency = searchParams.get("urgency")?.toLowerCase();
  const currentStatus = searchParams.get("status")?.toLowerCase();
  const currentDivision = searchParams.get("division")?.toLowerCase();
  const currentDistrict = searchParams.get("district")?.toLowerCase();

  const districts = divisionByDistrict(currentDivision as Division);

  const activeCount = [
    currentGroup,
    currentUrgency,
    showStatus ? currentStatus : undefined,
    currentDivision,
    currentDistrict,
  ].filter(Boolean).length;

  const pushParams = (params: URLSearchParams) => {
    const query = params.toString();
    router.push(query ? `${pathName}?${query}` : pathName, { scroll: false });
  };

  const handleFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    const normalizedKey = key.trim().toLowerCase();
    const normalizedValue = value.trim().toLowerCase();

    if (normalizedKey === "division") params.delete("district");
    params.delete("page");

    if (normalizedValue) {
      params.set(normalizedKey, normalizedValue);
    } else {
      params.delete(normalizedKey);
    }
    pushParams(params);
  };

  const handleToggle = (key: string, value: string, current?: string) => {
    handleFilter(key, current === value.toLowerCase() ? "" : value);
  };

  const handleClear = () => {
    const params = new URLSearchParams(searchParams.toString());
    FILTER_KEYS.forEach((key) => params.delete(key));
    pushParams(params);
  };

  const groupChips = (
    <div>
      <div className="scrolled flex flex-nowrap gap-2 overflow-x-auto pb-1">
        {blood_groups.map((item) => {
          const active = currentGroup === item.toString().toLowerCase();

          return (
            <Button
              key={item}
              type="button"
              variant={active ? "primary" : "secondary"}
              size="sm"
              aria-pressed={active}
              onClick={() =>
                handleToggle("group", item.toString(), currentGroup)
              }
              className="shrink-0"
            >
              {BLOOD_GROUP_LABEL[item]}
            </Button>
          );
        })}
      </div>
    </div>
  );

  const selects = (
    <>
      <Select
        label="Urgency"
        onChange={(e) => handleFilter("urgency", e.target.value)}
        className="capitalize"
        value={currentUrgency ?? ""}
      >
        <option value="">All Urgency</option>
        {URGENCY_OPTIONS.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </Select>

      {showStatus && (
        <Select
          label="Status"
          onChange={(e) => handleFilter("status", e.target.value)}
          className="capitalize"
          value={currentStatus ?? ""}
        >
          <option value="">All Status</option>
          {STATUS_OPTIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
      )}

      <Select
        label="Division"
        onChange={(e) => handleFilter("division", e.target.value)}
        className="capitalize"
        value={currentDivision ?? ""}
      >
        <option value="">Select Division</option>
        {Division &&
          Division.map((item, index) => (
            <option key={index} value={item}>
              {item}
            </option>
          ))}
      </Select>

      <Select
        label="District"
        onChange={(e) => handleFilter("district", e.target.value)}
        className="capitalize"
        value={currentDistrict ?? ""}
      >
        {districts ? (
          <>
            <option value="">Select District</option>
            {districts.map((item, index) => (
              <option key={index} value={item}>
                {item}
              </option>
            ))}
          </>
        ) : (
          <option value="">Please select a Division first</option>
        )}
      </Select>
    </>
  );

  return (
    <>
      {/* desktop */}
      <div className="hidden lg:block">
        <Card className="hover:bg-surface! space-y-4">
          {groupChips}

          <div
            className={`grid items-end gap-3 ${
              showStatus
                ? "lg:grid-cols-[1fr_1fr_1fr_1fr_auto]"
                : "lg:grid-cols-[1fr_1fr_1fr_auto]"
            }`}
          >
            {selects}

            <div className="mb-1">
              <Button
                type="button"
                variant="secondary"
                className="w-full py-2.75 lg:w-36"
                onClick={handleClear}
              >
                Clear filter
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/*  mobile*/}
      <div className="lg:hidden">
        <Card className="hover:bg-surface! space-y-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => setOpen(true)}
            >
              <SlidersHorizontal size={17} className="text-current" />
              Filters
              {activeCount > 0 && (
                <span className="bg-primary text-btn-primary-text flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold">
                  {activeCount}
                </span>
              )}
            </Button>

            {activeCount > 0 && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleClear}
              >
                Clear
              </Button>
            )}
          </div>

          {groupChips}
        </Card>
      </div>

      {open && (
        <PopupModal label="More filters" onClose={() => setOpen(false)}>
          <div className="space-y-4">{selects}</div>
          <div className="mt-6 grid grid-cols-[1fr_1.4fr] gap-3">
            <Button type="button" variant="secondary" onClick={handleClear}>
              Clear
            </Button>
            <Button type="button" onClick={() => setOpen(false)}>
              More filters
            </Button>
          </div>
        </PopupModal>
      )}
    </>
  );
};

export default BloodRequestFilter;
