"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, Droplets } from "lucide-react";
import UserAvatar from "@/components/shared/UserAvatar";
import formatDate from "@/helpers/formatDate";
import { ImageAsset } from "@/types/index.types";

interface DonationDonor {
  id: string;
  name: string;
  avatar: ImageAsset | null;
}

interface DonationCardProps {
  id: string;
  donationDate: string;
  units: number;
  place: string | null;
  note?: string | null;
  coverImage?: ImageAsset | null;
  donor?: DonationDonor | null;
  showDonor?: boolean;
  className?: string;
}

const DonationCard = ({
  donationDate,
  units,
  place,
  note,
  coverImage,
  donor,
  showDonor = true,
  className,
}: DonationCardProps) => {
  const [coverFailed, setCoverFailed] = useState(false);
  const showCover = Boolean(coverImage?.url) && !coverFailed;
  const showDonorInfo = showDonor && Boolean(donor);

  return (
    <div
      className={clsx(
        "border-border bg-surface overflow-hidden rounded-[20px] border p-4 md:p-5",
        className,
      )}
    >
      {/* header  */}
      {showDonorInfo ? (
        <div className="flex min-w-0 items-center gap-2.5">
          <UserAvatar name={donor!.name} avatar={donor!.avatar} size={40} />

          <div className="min-w-0">
            <h4 className="line-clamp-1 text-[15px]">{donor!.name}</h4>
            <p className="p12 mt-0.5">{formatDate(donationDate)}</p>
          </div>
        </div>
      ) : (
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full">
            <Droplets size={20} />
          </span>

          <div className="min-w-0">
            <h4 className="text-[15px]">Blood donation</h4>
            <p className="p12 mt-0.5">{formatDate(donationDate)}</p>
          </div>
        </div>
      )}

      {/* cover */}
      <div className="bg-secondary-bg relative -mx-2 mt-4 h-36 overflow-hidden rounded-[14px] md:-mx-2.5 md:h-40">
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
      </div>

      {/* details */}
      <dl className="divide-border border-border mt-4 divide-y border-y text-sm">
        {place && (
          <div className="flex items-center justify-between gap-3 py-2.5">
            <dt className="text-text-muted">Place</dt>
            <dd className="text-text-primary line-clamp-1 text-right font-medium">
              {place}
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 py-2.5">
          <dt className="text-text-muted">Units</dt>
          <dd className="text-text-primary font-medium">
            {units} {units === 1 ? "bag" : "bags"}
          </dd>
        </div>
      </dl>

      {/* note */}
      {note && <p className="mt-3 line-clamp-3">{note}</p>}

      {/* footer */}
      {showDonorInfo && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="p12">Shared by the donor</p>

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
  );
};

export default DonationCard;
