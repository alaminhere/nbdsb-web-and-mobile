import React, { Suspense } from "react";
import Loading from "../shared/Loading";
import SectionLabel from "../shared/SectionLabel";
import BloodRequestFilter from "../shared/FindBloodRequestFilter";

const RequestHero = () => {
  return (
    <section className="bg-secondary-bg">
      <div className="app-container pt-25 pb-10 md:pt-30">
        <div className="">
          <SectionLabel>Blood requests</SectionLabel>
          <h2 className="">Urgent Blood Requests</h2>
          <p className="mt-2 mb-9 w-full max-w-135 text-sm md:text-base">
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
