"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import Pagination from "../Pagination";
import { useLazyGetMyDonationsQuery } from "@/redux/feature/donationApi";
import DashboardDonationCard from "./DashboardDonationCard";

const MyBloodDonationSection = () => {
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page"));

  const [getMyDonations, { data }] = useLazyGetMyDonationsQuery();

  useEffect(() => {
    getMyDonations({
      page: page ?? 1,
      limit: 6,
    });
  }, [getMyDonations, page]);

  const donationData = data?.data;
  const donations = donationData?.donations;
  const totalPages = donationData?.totalPage ?? 1;
  const currentPage = donationData?.currentPage ?? 1;
  const totalItems = donationData?.totalItems ?? 1;

  return (
    <section className="mt-8">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {donations?.map((item) => (
          <DashboardDonationCard key={item.id} item={item} showDonor={true} />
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

export default MyBloodDonationSection;
