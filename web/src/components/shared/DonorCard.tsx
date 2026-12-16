"use client";

import clsx from "clsx";
import Link from "next/link";
import UserAvatar from "./UserAvatar";
import formatDate from "@/helpers/formatDate";
import { ArrowRight, MessageCircle } from "lucide-react";
import { BLOOD_GROUP_LABEL, BloodGroup, ImageAsset } from "@/types/index.types";

interface DonorCardProps {
  id: string;
  name: string;
  division: string;
  district: string;
  bloodGroup: string;
  lastDonation: string;
  available: boolean;
  className?: string;
  avatar: ImageAsset | null;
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
  avatar,
}: DonorCardProps) => {
  const handleSendMessage = (userId: string) => {
    console.log(userId);
    // TODO:
  };

  return (
    <div
      className={clsx(
        "border-border bg-surface rounded-2xl border p-5",
        className,
      )}
    >
      {/* header */}
      <div className="flex items-center gap-3">
        <UserAvatar name={name} avatar={avatar} size={46} />

        <div className="min-w-0 flex-1">
          <h4 className="line-clamp-1">{name}</h4>
          <p className="p12 mt-0.5 line-clamp-1">
            {division} · {district}
          </p>
        </div>
      </div>

      {/* details */}
      <dl className="divide-border border-border mt-4 divide-y border-y text-sm">
        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-text-muted">Blood group</dt>
          <dd className="text-error font-bold uppercase">
            {BLOOD_GROUP_LABEL[bloodGroup as BloodGroup]}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-text-muted">Last donation</dt>
          <dd className="text-text-primary font-medium">
            {formatDate(lastDonation)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-text-muted">Status</dt>
          <dd
            className={clsx(
              "flex items-center gap-1.5 text-[13px] font-bold",
              available ? "text-success" : "text-warning",
            )}
          >
            <span className="size-1.5 rounded-full bg-current" />
            {available ? "Available" : "Unavailable"}
          </dd>
        </div>
      </dl>

      {/* actions */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => handleSendMessage(id)}
          className="text-text-muted hover:text-text-primary flex cursor-pointer items-center gap-1.5 text-sm transition-colors duration-200"
        >
          <MessageCircle size={16} />
          Send message
        </button>

        <Link
          href={`/donors/${id}`}
          className="text-text-primary group flex items-center gap-1.5 text-sm font-medium"
        >
          View profile
          <ArrowRight
            size={16}
            className="text-primary transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </div>
  );
};

export default DonorCard;
