import Loading from "@/components/shared/Loading";
import { Suspense } from "react";
import PageContent from "./pageContent";

const SingleDonorsPage = () => {
  return (
    <Suspense fallback={<Loading />}>
      <PageContent />
    </Suspense>
  );
};

export default SingleDonorsPage;
