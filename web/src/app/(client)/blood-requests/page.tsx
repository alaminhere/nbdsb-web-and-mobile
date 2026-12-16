import BloodRequestSection from "@/components/client/BloodRequestSection";
import RequestHero from "@/components/client/RequestHero";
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
