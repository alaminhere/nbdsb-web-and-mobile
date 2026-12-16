"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import Pagination from "../shared/Pagination";
import { useLazyGetCampaignsQuery } from "@/redux/feature/campaignApi";
import CampaignCard from "../shared/CampaignCard";

const CampaignSection = () => {
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("search")?.toLowerCase();
  const currentCompleted = searchParams.get("completed")?.toLowerCase();
  const currentUpcoming = searchParams.get("upcoming")?.toLowerCase();
  const page = Number(searchParams.get("page"));

  const [getCampaigns, { data }] = useLazyGetCampaignsQuery();

  useEffect(() => {
    getCampaigns({
      ...(currentSearch && { search: currentSearch }),
      ...(currentCompleted && {
        completed: currentCompleted === "true",
      }),
      ...(currentUpcoming && {
        upcoming: currentUpcoming === "true",
      }),
      ...(page > 0 && { page }),
      limit: 6,
    });
  }, [currentCompleted, currentSearch, currentUpcoming, getCampaigns, page]);

  const campaignData = data?.data;
  const campaigns = campaignData?.campaigns;
  const totalPages = campaignData?.totalPage ?? 1;
  const currentPage = campaignData?.currentPage ?? 1;
  const totalItems = campaignData?.totalItems ?? 1;

  return (
    <section className="app-container">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {campaigns?.map((campaign) => (
          <CampaignCard key={campaign.id} {...campaign} />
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

export default CampaignSection;
