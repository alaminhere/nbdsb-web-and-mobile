"use client";

import { useState } from "react";

import Button from "@/components/ui/button";
import CreateBloodRequestForm from "./CreateBloodReqForm";
import clsx from "clsx";

const AddBloodRequestButton = ({ className }: { className?: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        onClick={() => setOpen(!open)}
        className={clsx("w-full md:w-fit", className)}
      >
        Add Blood Request
      </Button>
      <CreateBloodRequestForm
        open={open}
        setOpen={setOpen}
        bloodRequest={null}
      />
    </>
  );
};

export default AddBloodRequestButton;
