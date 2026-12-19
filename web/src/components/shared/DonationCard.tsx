"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Droplets } from "lucide-react";
import UserAvatar from "@/components/shared/UserAvatar";
import formatDate from "@/helpers/formatDate";
import { Donation } from "@/types/bloodDonation.types";

type DonationCardProps = {
  item: Donation;
  showDonor?: boolean;
  className?: string;
};

const DonationCard = ({ item, showDonor, className }: DonationCardProps) => {
  const { donationDate, units, place, note, coverImage, donor, donationCount } =
    item;
  const [coverFailed, setCoverFailed] = useState(false);
  const showCover = Boolean(coverImage?.url) && !coverFailed;
  const showDonorInfo = showDonor && Boolean(donor);

  const dateAndPlace = place
    ? `${formatDate(donationDate)} · ${place}`
    : formatDate(donationDate);

  return (
    <div
      className={clsx(
        "border-border bg-surface overflow-hidden rounded-[20px] border",
        className,
      )}
    >
      {/* cover */}
      <div className="bg-secondary-bg relative h-40 w-full">
        {showCover ? (
          <Image
            src={coverImage!.url}
            alt={donor ? `${donor.name}'s donation` : "Blood donation"}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
            onError={() => setCoverFailed(true)}
          />
        ) : (
          <div className="text-border-hover flex h-full items-center justify-center">
            <Droplets size={36} />
          </div>
        )}

        <span className="bg-primary text-btn-primary-text absolute top-3 right-3 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
          <Droplets size={14} />
          {units} {units === 1 ? "bag" : "bags"}
        </span>
      </div>

      <div className="p-4">
        {/* header */}

        <div className="flex min-w-0 items-center gap-2.5">
          <UserAvatar name={donor!.name} avatar={donor!.avatar} size={40} />
          <div className="min-w-0">
            <h4 className="line-clamp-1 text-[15px]">{donor!.name}</h4>
            <p className="p12 mt-0.5 line-clamp-1">{dateAndPlace}</p>
          </div>
        </div>

        {/* note */}
        {note && <p className="mt-3 line-clamp-2">{note}</p>}

        {/* footer */}
        {showDonorInfo && (
          <div className="border-border mt-3 flex items-center justify-between gap-3 border-t pt-3">
            <div className="p12 flex items-center justify-start gap-2">
              <Droplets size={18} className="text-primary" />{" "}
              <span>{donationCount} donation so far</span>
            </div>

            <Link
              href={`/donors/${donor!.id}`}
              className="text-text-primary group flex items-center gap-1.5 text-sm font-medium"
            >
              View profile
              <ArrowRight
                size={16}
                className="text-primary transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default DonationCard;
