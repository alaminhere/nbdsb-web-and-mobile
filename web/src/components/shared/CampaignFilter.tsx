"use client";

import { useEffect, useRef, useState } from "react";
import Card from "@/components/ui/card";
import Button from "../ui/button";
import Input from "../ui/input";
import Label from "../ui/label";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Status = "all" | "upcoming" | "completed";
const FILTER_KEYS = ["search", "completed", "upcoming", "page"];
const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: "all", label: "All" },
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Completed" },
];

const CampaignFilter = () => {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("search") ?? "";
  const currentStatus: Status =
    searchParams.get("completed") === "true"
      ? "completed"
      : searchParams.get("upcoming") === "true"
        ? "upcoming"
        : "all";

  const [search, setSearch] = useState(currentSearch);
  const skipDebounce = useRef(false);

  const pushParams = (params: URLSearchParams) => {
    const query = params.toString();
    router.push(query ? `${pathName}?${query}` : pathName, { scroll: false });
  };
  const handleSearch = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const trimmed = value.trim();

    params.delete("page");
    if (trimmed) {
      params.set("search", trimmed);
    } else {
      params.delete("search");
    }
    pushParams(params);
  };
  const handleStatus = (status: Status) => {
    const params = new URLSearchParams(searchParams.toString());

    params.delete("completed");
    params.delete("upcoming");
    params.delete("page");

    if (status !== "all") params.set(status, "true");
    pushParams(params);
  };
  const handleClear = () => {
    const params = new URLSearchParams(searchParams.toString());
    FILTER_KEYS.forEach((key) => params.delete(key));

    if (search) {
      skipDebounce.current = true;
      setSearch("");
    }
    pushParams(params);
  };
  useEffect(() => {
    if (skipDebounce.current) {
      skipDebounce.current = false;
      return;
    }
    if (search.trim() === currentSearch) return;

    const t = setTimeout(() => handleSearch(search), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <Card className="hover:bg-surface! space-y-4">
      {/* status */}
      <div>
        <Label label="Status" className="mb-2" />
        <div className="scrolled flex flex-nowrap gap-2 overflow-x-auto pb-1">
          {STATUS_OPTIONS.map(({ value, label }) => {
            const active = currentStatus === value;

            return (
              <Button
                key={value}
                type="button"
                variant={active ? "primary" : "secondary"}
                size="sm"
                aria-pressed={active}
                onClick={() => handleStatus(value)}
                className="shrink-0"
              >
                {label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* search &  clear */}
      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_auto]">
        <Input
          label="Search campaign"
          placeholder="Search by campaign name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="mb-1">
          <Button
            type="button"
            variant="secondary"
            className="w-full py-2.75 sm:w-36"
            onClick={handleClear}
          >
            Clear filter
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default CampaignFilter;
