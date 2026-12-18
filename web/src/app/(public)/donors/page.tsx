import DonorSection from "@/components/public/DonorSection";
import DonorsHero from "@/components/public/DonorsHero";
import Loading from "@/components/shared/Loading";
import { Suspense } from "react";

const DonorsPage = () => {
  return (
    <>
      <DonorsHero />
      <Suspense fallback={<Loading />}>
        <DonorSection />
      </Suspense>
    </>
  );
};

export default DonorsPage;
