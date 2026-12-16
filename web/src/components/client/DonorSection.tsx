"use client";

import { District, Division, isValidDistrict } from "@/constants/locations";
import { BloodGroup } from "@/types/index.types";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import DonorCard from "../shared/DonorCard";
import Pagination from "../shared/Pagination";
import { useLazyGetDonorsQuery } from "@/redux/feature/donorApi";

const DonorSection = () => {
  const searchParams = useSearchParams();
  const currentGroup = searchParams.get("group")?.toLowerCase();
  const currentDivision = searchParams.get("division")?.toLowerCase();
  const currentDistrict = searchParams.get("district")?.toLowerCase();
  const currentName = searchParams.get("name")?.toLowerCase();
  const page = Number(searchParams.get("page"));

  const [getDonors, { data }] = useLazyGetDonorsQuery();

  useEffect(() => {
    const isValidDivision = Division.includes(currentDivision as Division);

    getDonors({
      ...(currentGroup && { group: currentGroup as BloodGroup }),
      ...(currentName && { name: currentName }),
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
    currentName,
    currentDivision,
    currentDistrict,
    page,
    getDonors,
  ]);

  const donorData = data?.data;
  const donors = donorData?.donors;
  const totalPages = donorData?.totalPage ?? 1;
  const currentPage = donorData?.currentPage ?? 1;
  const totalItems = donorData?.totalItems ?? 1;

  console.log(data);
  return (
    <section className="app-container">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {donors?.map((item) => (
          <DonorCard
            id={item.userId}
            key={item.id}
            name={item.name}
            division={item.division ?? ""}
            bloodGroup={item.bloodGroup}
            district={item.district ?? ""}
            lastDonation={item.lastDonationDate ?? ""}
            available={item.isAvailable}
            avatar={item.avatar}
          />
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

export default DonorSection;
