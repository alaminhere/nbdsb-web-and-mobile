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
            Search 12,480 voluntary donors across Bangladesh. Contact details
            are shared only after the donor agrees. Become a Donor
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
