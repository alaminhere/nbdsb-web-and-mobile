"use client";

import Card from "@/components/ui/card";
import Select from "@/components/ui/select";
import Button from "../ui/button";
import Label from "../ui/label";
import blood_groups from "@/constants/bloodGroups";
import { BLOOD_GROUP_LABEL } from "@/types/index.types";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Input from "../ui/input";
import { DISTRICTS_BY_DIVISION, Division } from "@/constants/locations";
import { useEffect, useRef, useState } from "react";

const FILTER_KEYS = ["group", "division", "district", "name", "page"];

const FindDonorFilter = () => {
  const pathName = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentGroup = searchParams.get("group")?.toLowerCase();
  const currentDivision = searchParams.get("division")?.toLocaleLowerCase();
  const currentDistrict = searchParams.get("district")?.toLocaleLowerCase();
  const currentName = searchParams.get("name")?.toLocaleLowerCase();

  const [name, setName] = useState(searchParams.get("name") ?? "");
  const skipDebounce = useRef(false);

  const district =
    currentDivision && DISTRICTS_BY_DIVISION[currentDivision as Division];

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

  return (
    <Card className="hover:bg-surface! space-y-3">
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
      <div className="grid flex-1 grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          placeholder="Search by name"
          label="donor name"
          value={name}
          onChange={(e) => setName(e.target.value.toString())}
        />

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
        <div className="mb-1 grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="secondary"
            className="w-full py-2.75 lg:mb-0"
            onClick={handleClear}
          >
            Clear filter
          </Button>
          <Button className="w-full py-2.75 lg:mb-0">Search</Button>
        </div>
      </div>
    </Card>
  );
};

export default FindDonorFilter;
