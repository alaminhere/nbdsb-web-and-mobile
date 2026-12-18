import React, { Suspense } from "react";
import Loading from "../shared/Loading";
import SectionLabel from "../shared/SectionLabel";
import BloodRequestFilter from "../shared/FindBloodRequestFilter";

const RequestHero = () => {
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
          <SectionLabel>Blood requests</SectionLabel>
          <h1 className="">Urgent Blood Requests</h1>
          <p className="mt-3 mb-4 w-full max-w-175 text-base md:mb-9 md:text-lg">
            Every request is reviewed by a moderator before it appears here.
            Respond if your blood group matches and you are eligible.
          </p>
        </div>
        <Suspense fallback={<Loading />}>
          <BloodRequestFilter />
        </Suspense>
      </div>
    </section>
  );
};

export default RequestHero;
