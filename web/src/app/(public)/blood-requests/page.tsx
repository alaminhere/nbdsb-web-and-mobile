import BloodRequestSection from "@/components/public/BloodRequestSection";
import RequestHero from "@/components/public/RequestHero";
import Loading from "@/components/shared/Loading";
import React, { Suspense } from "react";

const page = () => {
  return (
    <>
      <RequestHero />
      <Suspense fallback={<Loading />}>
        <BloodRequestSection />
      </Suspense>
    </>
  );
};

export default page;
