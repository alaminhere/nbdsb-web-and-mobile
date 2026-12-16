"use client";

import Card from "@/components/ui/card";
import Select from "@/components/ui/select";
import Button from "../ui/button";
import Label from "../ui/label";
import blood_groups from "@/constants/bloodGroups";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BLOOD_GROUP_LABEL, Urgency } from "@/types/index.types";
import { DISTRICTS_BY_DIVISION, Division } from "@/constants/locations";

const FILTER_KEYS = ["urgency", "group", "division", "district", "page"];
const URGENCY_OPTIONS: Urgency[] = ["critical", "urgent", "normal"];

const BloodRequestFilter = () => {
  const pathName = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentGroup = searchParams.get("group")?.toLowerCase();
  const currentUrgency = searchParams.get("urgency")?.toLowerCase();
  const currentDivision = searchParams.get("division")?.toLowerCase();
  const currentDistrict = searchParams.get("district")?.toLowerCase();

  const districts = currentDivision
    ? DISTRICTS_BY_DIVISION[currentDivision as Division]
    : undefined;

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

  return (
    <Card className="hover:bg-surface! space-y-4">
      {/* blood group */}
      <div>
        <Label label="Blood Group" className="mb-2" />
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

      {/* urgency + location + clear */}
      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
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

        <div className="mb-1 sm:col-span-2 lg:col-span-1">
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
  );
};

export default BloodRequestFilter;
