import Loading from "@/components/shared/Loading";
import SectionBar from "@/components/shared/dashboard/sectionBar";
import { Suspense } from "react";
import CreateBloodDonationButton from "@/components/shared/form/CreateBloodDonationButton";
import MyBloodDonationSection from "@/components/shared/dashboard/MyBloodDonationSection";

const page = () => {
  return (
    <section className="p-4">
      <div className="mb-8 flex flex-col items-end justify-between md:flex-row">
        <SectionBar
          title="My Blood Donations"
          description="Every donation you have made through Nobojagoron, with its hospital, request and verification status."
        />
        <CreateBloodDonationButton className="mt-5! md:mt-0!" />
      </div>

      <Suspense fallback={<Loading />}>
        <MyBloodDonationSection />
      </Suspense>
    </section>
  );
};

export default page;
