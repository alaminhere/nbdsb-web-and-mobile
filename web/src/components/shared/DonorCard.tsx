"use client";

import clsx from "clsx";
import DonorAvatar from "./DonorAvatar";
import Card from "../ui/card";
import formatDate from "@/helpers/formatDate";
import Button from "../ui/button";
import { MessagesCircle, User } from "lucide-react";
import Link from "next/link";

interface DonorCardProps {
  id: string;
  name: string;
  division: string;
  district: string;
  bloodGroup: string;
  lastDonation: string;
  available: boolean;
  className?: string;
}

const DonorCard = ({
  id,
  name,
  division,
  district,
  bloodGroup,
  lastDonation,
  available,
  className,
}: DonorCardProps) => {
  const handleSendMessage = (userId: string) => {
    console.log(userId);
  };
  return (
    <Card className={clsx(className)}>
      <DonorAvatar
        name={name}
        division={division}
        district={district}
        bloodGroup={bloodGroup}
      />

      <div className="border-border my-4 flex items-center justify-between border-y py-3">
        <div>
          <p className="p12">Last donation</p>
          <p className="text-text-primary mt-1 font-medium">
            {formatDate(lastDonation)}
          </p>
        </div>

        <span
          className={clsx(
            "flex items-center gap-1.5 text-[13px] font-bold",
            available ? "text-success" : "text-warning",
          )}
        >
          <span className="size-1.5 rounded-full bg-current" />
          {available ? "Available" : "Unavailable"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Link href={`/donor/${id}`}>
          <Button variant="secondary" size="sm" className=" ">
            <User size={17} className="text-current" /> View Profile
          </Button>
        </Link>

        <Button
          onClick={() => handleSendMessage(id)}
          variant="secondary"
          size="sm"
        >
          <MessagesCircle size={17} className="text-current" />
          Send message
        </Button>
      </div>
    </Card>
  );
};

export default DonorCard;
