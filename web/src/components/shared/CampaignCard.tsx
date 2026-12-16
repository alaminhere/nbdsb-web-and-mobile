"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { ArrowRight, CalendarDays, Megaphone, Star } from "lucide-react";
import formatDate from "@/helpers/formatDate";
import { ImageAsset } from "@/types/index.types";

interface CampaignCardProps {
  id: string;
  slug: string;
  title: string;
  content: string;
  image?: ImageAsset | null;
  isFeatured?: boolean;
  createdAt: string;
  className?: string;
}

const CampaignCard = ({
  slug,
  title,
  content,
  image,
  isFeatured = false,
  createdAt,
  className,
}: CampaignCardProps) => {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(image?.url) && !imageFailed;

  return (
    <Link
      href={`/campaigns/${slug}`}
      className={clsx(
        "group border-border bg-surface hover:border-border-hover block overflow-hidden rounded-2xl border transition-colors duration-200",
        className,
      )}
    >
      {/* cover */}
      <div className="bg-secondary-bg relative h-36 w-full md:h-40">
        {showImage ? (
          <Image
            src={image!.url}
            alt={title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="text-border-hover flex h-full items-center justify-center">
            <Megaphone size={36} />
          </div>
        )}

        {isFeatured && (
          <span className="bg-primary text-btn-primary-text absolute top-3 left-3 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
            <Star size={13} />
            Featured
          </span>
        )}
      </div>

      {/* body */}
      <div className="p-4 md:p-5">
        <p className="p12 flex items-center gap-1.5">
          <CalendarDays size={14} className="shrink-0" />
          {formatDate(createdAt)}
        </p>

        <h4 className="mt-2 line-clamp-2">{title}</h4>
        <p className="mt-2 line-clamp-2">{content}</p>

        <div className="border-border mt-4 flex items-center justify-between border-t pt-3">
          <span className="p12">Campaign</span>

          <span className="text-text-primary flex items-center gap-1.5 text-sm font-medium">
            Read more
            <ArrowRight
              size={16}
              className="text-primary transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default CampaignCard;
