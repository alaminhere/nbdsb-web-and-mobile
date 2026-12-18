import CampaignHero from "@/components/public/CampaignHero";
import CampaignSection from "@/components/public/CampaignSection";
import ActivityDetails from "@/components/shared/ActivityDetails";
import Loading from "@/components/shared/Loading";
import { Suspense } from "react";

const page = () => {
  return (
    <>
      <CampaignHero />
      <Suspense fallback={<Loading />}>
        <CampaignSection />
      </Suspense>
      <ActivityDetails />
    </>
  );
};

export default page;
