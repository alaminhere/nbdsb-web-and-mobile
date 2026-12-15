import SectionLabel from "@/components/shared/SectionLabel";
import FindDonorFilter from "../shared/FindDonorFilter";
import { Suspense } from "react";
import Loading from "../shared/Loading";

const DonorsHero = () => {
  return (
    <section className="bg-secondary-bg">
      <div className="app-container pt-25 pb-10 md:pt-30">
        <SectionLabel>Find donors</SectionLabel>
        <div className="">
          <h2 className="">Find a verified donor near you</h2>
          <p className="mt-2 mb-9 w-full max-w-135 text-sm md:text-base">
            Search 12,480 voluntary donors across Bangladesh. Contact details
            are shared only after the donor agrees. Become a Donor
          </p>
        </div>
        <Suspense fallback={<Loading />}>
          <FindDonorFilter />
        </Suspense>
      </div>
    </section>
  );
};

export default DonorsHero;
