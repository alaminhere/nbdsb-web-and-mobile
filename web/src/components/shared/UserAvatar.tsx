"use client";

import { useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import getInitials from "@/helpers/getInitials";
import { ImageAsset } from "@/types/index.types";

interface UserAvatarProps {
  name: string;
  avatar?: ImageAsset | null;
  size?: number;
  className?: string;
}

const UserAvatar = ({
  name,
  avatar,
  size = 44,
  className,
}: UserAvatarProps) => {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(avatar?.url) && !failed;

  return (
    <span
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      className={clsx(
        "bg-border text-text-primary relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-extrabold",
        className,
      )}
    >
      {showImage ? (
        <Image
          src={avatar!.url}
          alt={name}
          fill
          sizes={`${size}px`}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        getInitials(name) || "N/A"
      )}
    </span>
  );
};

export default UserAvatar;
