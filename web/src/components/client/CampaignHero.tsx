import React, { Suspense } from "react";
import SectionLabel from "../shared/SectionLabel";
import Loading from "../shared/Loading"; 
import CampaignFilter from "../shared/CampaignFilter";

const CampaignHero = () => {
  return (
    <section className="bg-secondary-bg">
      <div className="app-container pt-25 pb-10 md:pt-30">
        <div className="">
          <SectionLabel>Campaigns</SectionLabel>
          <h2 className="">Community Campaigns</h2>
          <p className="mt-2 mb-9 w-full max-w-135 text-sm md:text-base">
            Campaigns that unite our community through blood donation and
            awareness.
          </p>
        </div>
        <Suspense fallback={<Loading />}>
          <CampaignFilter />
        </Suspense>
      </div>
    </section>
  );
};

export default CampaignHero;
