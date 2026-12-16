import DonationHero from "@/components/client/DonationHero";
import DonationSection from "@/components/client/DonationSection";
import Loading from "@/components/shared/Loading";
import { Suspense } from "react";

const page = () => {
  return (
    <>
      <DonationHero />
      <Suspense fallback={<Loading />}>
        <DonationSection />
      </Suspense>
    </>
  );
};

export default page;
