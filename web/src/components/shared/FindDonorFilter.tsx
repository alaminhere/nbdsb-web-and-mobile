"use client";

import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import Card from "@/components/ui/card";
import Select from "@/components/ui/select";
import Button from "../ui/button";
import Label from "../ui/label";
import Input from "../ui/input";
import blood_groups from "@/constants/bloodGroups";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DISTRICTS_BY_DIVISION, Division } from "@/constants/locations";
import PopupModal from "./dashboard/PopupModal";
import { BLOOD_GROUP_LABEL } from "@/types/index.types";

const FILTER_KEYS = ["group", "division", "district", "name", "page"];

const FindDonorFilter = () => {
  const pathName = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const currentGroup = searchParams.get("group")?.toLowerCase();
  const currentDivision = searchParams.get("division")?.toLocaleLowerCase();
  const currentDistrict = searchParams.get("district")?.toLocaleLowerCase();
  const currentName = searchParams.get("name")?.toLocaleLowerCase();

  const [name, setName] = useState(searchParams.get("name") ?? "");
  const skipDebounce = useRef(false);

  const district =
    currentDivision && DISTRICTS_BY_DIVISION[currentDivision as Division];

  const activeCount = [
    currentGroup,
    currentDivision,
    currentDistrict,
    currentName,
  ].filter(Boolean).length;

  const handleFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    const normalizedKey = key.trim().toLowerCase();
    const normalizedValue = value.trim().toLowerCase();

    if (normalizedKey === "division" && currentDivision) {
      params.delete("district");
    }
    if (normalizedValue) {
      params.set(normalizedKey, normalizedValue);
    } else {
      params.delete(normalizedKey);
    }

    const query = params.toString();
    router.push(query ? `${pathName}?${query}` : pathName);
  };

  const handleClear = () => {
    const params = new URLSearchParams(searchParams.toString());
    FILTER_KEYS.forEach((key) => params.delete(key));

    if (name) {
      skipDebounce.current = true;
      setName("");
    }

    const query = params.toString();
    router.push(query ? `${pathName}?${query}` : pathName);
  };

  useEffect(() => {
    if (skipDebounce.current) {
      skipDebounce.current = false;
      return;
    }
    if (name.trim().toLowerCase() === (currentName ?? "")) return;

    const t = setTimeout(() => {
      handleFilter("name", name);
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  const groupChips = (
    <div>
      <Label label="Blood Group" className="mb-2" />
      <div className="scrolled flex flex-nowrap gap-2 overflow-x-auto pb-1">
        {blood_groups.map((item, index) => {
          return (
            <Button
              variant={
                currentGroup === item.toLocaleLowerCase()
                  ? "primary"
                  : "secondary"
              }
              size="sm"
              key={index}
              onClick={() => handleFilter("group", item.toString())}
              className="shrink-0"
            >
              {BLOOD_GROUP_LABEL[item]}
            </Button>
          );
        })}
      </div>
    </div>
  );

  const nameInput = (
    <Input
      placeholder="Search by name"
      label="donor name"
      value={name}
      onChange={(e) => setName(e.target.value.toString())}
    />
  );

  const locationSelects = (
    <>
      <Select
        label="Division"
        onChange={(e) => handleFilter("division", e.target.value.toString())}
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
        label="district"
        onChange={(e) => handleFilter("district", e.target.value.toString())}
        className="capitalize"
        value={currentDistrict ?? ""}
      >
        {district ? (
          <>
            <option value="">Select District</option>
            {district.map((item, index) => (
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
      {/* */}
      <div className="hidden lg:block">
        <Card className="hover:bg-surface! space-y-3">
          {groupChips}

          <div className="grid grid-cols-4 items-end gap-3">
            {nameInput}
            {locationSelects}

            <div className="mb-1">
              <Button
                type="button"
                variant="secondary"
                className="w-full py-2.75 lg:mb-0"
                onClick={handleClear}
              >
                Clear filter
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* */}
      <div className="lg:hidden">
        <Card className="hover:bg-surface! space-y-3">
          {nameInput}

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => setOpen(true)}
            >
              <SlidersHorizontal size={17} className="text-current" />
              More filters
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
        <PopupModal label="More filters " onClose={() => setOpen(false)}>
          <div className="space-y-4">{locationSelects}</div>

          <div className="mt-6 grid grid-cols-[1fr_1.4fr] gap-3">
            <Button type="button" variant="secondary" onClick={handleClear}>
              Clear
            </Button>
            <Button type="button" onClick={() => setOpen(false)}>
              Show results
            </Button>
          </div>
        </PopupModal>
      )}
    </>
  );
};

export default FindDonorFilter;
