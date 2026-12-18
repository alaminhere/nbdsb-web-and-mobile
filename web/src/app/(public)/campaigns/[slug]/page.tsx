import Loading from "@/components/shared/Loading";
import React, { Suspense } from "react";
import PageContent from "./PageContent";

const page = () => {
  return (
    <Suspense fallback={<Loading />}>
      <PageContent />
    </Suspense>
  );
};

export default page;
