import BloodRequestSection from "@/components/shared/dashboard/DashboardBloodRequestSection";
import BloodRequestFilter from "@/components/shared/FindBloodRequestFilter";
import Loading from "@/components/shared/Loading";
import SectionBar from "@/components/shared/dashboard/sectionBar";
import { Suspense } from "react";
import AddBloodRequestButton from "@/components/shared/form/AddBloodRequestButton";

const page = () => {
  return (
    <section className="p-4">
      <div className="mb-8 flex flex-col items-end justify-between md:flex-row">
        <SectionBar
          title="My Blood Requests"
          description="Track the requests you created, see donor responses and manage what can still be changed."
        />
        <AddBloodRequestButton className="mt-5! md:mt-0!" />
      </div>
      <Suspense fallback={<Loading />}>
        <BloodRequestFilter showStatus />
      </Suspense>
      <Suspense fallback={<Loading />}>
        <BloodRequestSection />
      </Suspense>
    </section>
  );
};

export default page;
