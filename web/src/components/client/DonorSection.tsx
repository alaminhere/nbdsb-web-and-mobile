"use client";

import { District, Division, isValidDistrict } from "@/constants/locations";
import { useLazyDonorsByFilterQuery } from "@/redux/feature/donorSlice";
import { BloodGroup } from "@/types/index.types";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import DonorCard from "../shared/DonorCard";
import Pagination from "../shared/Pagination";

const DonorSection = () => {
  const searchParams = useSearchParams();
  const currentGroup = searchParams.get("group")?.toLowerCase();
  const currentDivision = searchParams.get("division")?.toLowerCase();
  const currentDistrict = searchParams.get("district")?.toLowerCase();
  const currentName = searchParams.get("name")?.toLowerCase();
  const page = Number(searchParams.get("page"));

  const [donorsByFilter, { data }] = useLazyDonorsByFilterQuery();

  useEffect(() => {
    const isValidDivision = Division.includes(currentDivision as Division);

    donorsByFilter({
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
    });
  }, [
    currentGroup,
    currentName,
    currentDivision,
    currentDistrict,
    page,
    donorsByFilter,
  ]);

  const donors = data?.data.donors;
  const totalPage = data?.data?.totalPage ?? 1;

  return (
    <section className="app-container">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {donors?.map((item) => (
          <DonorCard
            id={item.id}
            key={item.id}
            name={item.name}
            division={item.division ?? ""}
            district={item.division ?? ""}
            bloodGroup={item.bloodGroup}
            lastDonation={item.lastDonationDate ?? ""}
            available={item.isAvailable}
          />
        ))}
      </div>

      <Pagination total={totalPage} />
    </section>
  );
};

export default DonorSection;
