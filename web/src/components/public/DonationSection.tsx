"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import Pagination from "../shared/Pagination";
import { useLazyGetDonationsQuery } from "@/redux/feature/donationApi";
import DonationCard from "../shared/DonationCard";

const DonationSection = () => {
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page"));

  const [getDonations, { data }] = useLazyGetDonationsQuery();

  useEffect(() => {
    getDonations({
      ...(page > 0 && { page }),
      limit: 6,
    });
  }, [page, getDonations]);

  const donationData = data?.data;
  const donation = donationData?.donations;
  const totalPages = donationData?.totalPage ?? 1;
  const currentPage = donationData?.currentPage ?? 1;
  const totalItems = donationData?.totalItems ?? 1;

  console.log(donation);
  return (
    <section className="app-container">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {donation?.map((item) => (
          <DonationCard key={item.id} item={item} showDonor />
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

export default DonationSection;
