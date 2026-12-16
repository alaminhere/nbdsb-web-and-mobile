import DonorSection from "@/components/client/DonorSection";
import DonorsHero from "@/components/client/DonorsHero";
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
