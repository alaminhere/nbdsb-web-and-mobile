import DonationHero from "@/components/public/DonationHero";
import DonationSection from "@/components/public/DonationSection";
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
