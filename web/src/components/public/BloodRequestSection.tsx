"use client";

import { District, Division, isValidDistrict } from "@/constants/locations";
import { BloodGroup, Urgency } from "@/types/index.types";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import Pagination from "../shared/Pagination";
import { useLazyGetBloodRequestsQuery } from "@/redux/feature/bloodRequestApi";
import RequestCard from "../shared/RequestCard";
import { useRoom } from "@/hooks/useRoom";

const BloodRequestSection = () => {
  useRoom("blood-requests");
  const searchParams = useSearchParams();
  const currentGroup = searchParams.get("group")?.toLowerCase();
  const currentDivision = searchParams.get("division")?.toLowerCase();
  const currentDistrict = searchParams.get("district")?.toLowerCase();
  const currentUrgency = searchParams.get("urgency")?.toLowerCase();
  const page = Number(searchParams.get("page"));

  const [getBloodRequests, { data }] = useLazyGetBloodRequestsQuery();

  useEffect(() => {
    const isValidDivision = Division.includes(currentDivision as Division);

    getBloodRequests({
      ...(currentGroup && { group: currentGroup as BloodGroup }),
      ...(currentUrgency && {
        urgency: currentUrgency as Urgency,
      }),
      ...(isValidDivision && {
        division: currentDivision as Division,
      }),
      ...(currentDivision &&
        currentDistrict &&
        isValidDistrict(currentDivision, currentDistrict) && {
          district: currentDistrict as District,
        }),
      ...(page > 0 && { page }),
      limit: 6,
    });
  }, [
    currentGroup,
    currentUrgency,
    currentDivision,
    currentDistrict,
    page,
    getBloodRequests,
  ]);

  const bloodRequest = data?.data;
  const donors = bloodRequest?.requests;
  const totalPages = bloodRequest?.totalPage ?? 1;
  const currentPage = bloodRequest?.currentPage ?? 1;
  const totalItems = bloodRequest?.totalItems ?? 1;

  console.log(bloodRequest);
  return (
    <section className="app-container">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {donors?.map((item) => (
          <RequestCard key={item.id} {...item} />
        ))}
      </div>

      <Pagination
        totalPages={totalPages}
        currentPage={currentPage}
        totalItems={totalItems}
      />
    </section>
  );
};

export default BloodRequestSection;
