import React, { Suspense } from "react";
import SectionLabel from "../shared/SectionLabel";
import Loading from "../shared/Loading";
import CampaignFilter from "../shared/CampaignFilter";

const CampaignHero = () => {
  return (
    <section
      className="border-border/30 relative overflow-hidden border-b"
      style={{
        background: `
            radial-gradient(
              ellipse 55% 80% at 85% 30%,
              color-mix(in srgb, var(--primary) 14%, transparent),
              transparent 70%
            ),
            var(--background)
          `,
      }}
    >
      <div className="app-container pt-25 pb-10 md:pt-30">
        <div className="">
          <SectionLabel>Campaigns</SectionLabel>
          <h1 className="">Community Campaigns</h1>
          <p className="mt-3 mb-4 w-full max-w-175 text-base md:mb-9 md:text-lg">
            Campaigns that bring people together to promote blood donation and
            raise awareness.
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
