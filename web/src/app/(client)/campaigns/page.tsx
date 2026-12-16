import CampaignHero from "@/components/client/CampaignHero";
import CampaignSection from "@/components/client/CampaignSection"; 
import Loading from "@/components/shared/Loading";
import { Suspense } from "react";

const page = () => {
  return (
    <>
      <CampaignHero />
      <Suspense fallback={<Loading />}>
        <CampaignSection />
      </Suspense>
    </>
  );
};

export default page;
