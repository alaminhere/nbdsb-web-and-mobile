"use client";

import { District, Division, isValidDistrict } from "@/constants/locations";
import { BloodGroup, RequestStatus, Urgency } from "@/types/index.types";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import Pagination from "../Pagination";
import { useLazyGetMyBloodRequestsQuery } from "@/redux/feature/bloodRequestApi";
import DashboardRequestCard from "./DashboardRequestCard";

const MyBloodRequestSection = () => {
  const searchParams = useSearchParams();
  const currentGroup = searchParams.get("group")?.toLowerCase();
  const currentDivision = searchParams.get("division")?.toLowerCase();
  const currentDistrict = searchParams.get("district")?.toLowerCase();
  const currentUrgency = searchParams.get("urgency")?.toLowerCase();
  const status = searchParams.get("status");
  const page = Number(searchParams.get("page"));

  const [getMyBloodRequests, { data }] = useLazyGetMyBloodRequestsQuery();

  useEffect(() => {
    const isValidDivision = Division.includes(currentDivision as Division);

    getMyBloodRequests({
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
      ...(status && { status: status as RequestStatus }),
      ...(page > 0 && { page }),
      limit: 6,
    });
  }, [
    currentGroup,
    currentUrgency,
    currentDivision,
    currentDistrict,
    page,
    getMyBloodRequests,
    status,
  ]);

  const bloodRequest = data?.data;
  const request = bloodRequest?.requests;
  const totalPages = bloodRequest?.totalPage ?? 1;
  const currentPage = bloodRequest?.currentPage ?? 1;
  const totalItems = bloodRequest?.totalItems ?? 1;
  return (
    <section className="mt-8">
      <div className="border-border border-y">
        {request?.map((item) => (
          <DashboardRequestCard key={item.id} item={item} />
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

export default MyBloodRequestSection;
