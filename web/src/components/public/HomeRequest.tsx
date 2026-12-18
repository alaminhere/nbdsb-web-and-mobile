"use client";
import RequestCard from "@/components/shared/RequestCard";
import SectionLabel from "@/components/shared/SectionLabel";
import { useGetBloodRequestsQuery } from "@/redux/feature/bloodRequestApi";
const HomeRequest = () => {
  const { data: BloodReqData } = useGetBloodRequestsQuery({ limit: 6 });
  const request = BloodReqData?.data?.requests;

  return (
    <section className="app-container py-10 md:py-20">
      <div className="mb-6 md:mb-8">
        <SectionLabel>Urgent requests</SectionLabel>
        <h2>Needed in the next 24 hours</h2>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {request?.map((item, index) => {
          return <RequestCard key={index} {...item} />;
        })}
      </div>
    </section>
  );
};

export default HomeRequest;
