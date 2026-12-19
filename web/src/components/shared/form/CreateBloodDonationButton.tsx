"use client";

import { useState } from "react";
import Button from "@/components/ui/button";
import clsx from "clsx";
import CreateBloodDonationForm from "./CreateBloodDonationForm";

const CreateBloodDonationButton = ({ className }: { className?: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        onClick={() => setOpen(!open)}
        className={clsx("w-full md:w-fit", className)}
      >
        Add Blood Request
      </Button>
      <CreateBloodDonationForm open={open} setOpen={setOpen} donation={null} />
    </>
  );
};

export default CreateBloodDonationButton;
