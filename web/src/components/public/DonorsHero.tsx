import SectionLabel from "@/components/shared/SectionLabel";
import FindDonorFilter from "../shared/FindDonorFilter";
import { Suspense } from "react";
import Loading from "../shared/Loading";

const DonorsHero = () => {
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
        <SectionLabel>Find donors</SectionLabel>
        <div className="">
          <h1 className="">Find a verified donor near you</h1>
          <p className="mt-3 mb-4 w-full max-w-175 text-base md:mb-9 md:text-lg">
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
