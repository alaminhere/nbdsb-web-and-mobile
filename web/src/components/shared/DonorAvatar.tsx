import clsx from "clsx";

interface DonorAvatarProps {
  name: string;
  location: string;
  distance?: string;
  bloodGroup: string;
  className?: string;
}

const DonorAvatar = ({
  name,
  location,
  distance,
  bloodGroup,
  className,
}: DonorAvatarProps) => {
  const donorInitials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className={clsx("flex items-center gap-2", className)}>
      <div className="bg-border text-text-primary flex size-11 shrink-0 items-center justify-center rounded-full text-[15px] font-extrabold">
        {donorInitials}
      </div>

      <div className="min-w-0 flex-1">
        <h4 className="line-clamp-1">{name}</h4>
        <p className="p12 line-clamp-1">
          {location} · {distance}
        </p>
      </div>

      <span className="bg-primary text-text-primary flex h-7.5 min-w-9.5 shrink-0 items-center justify-center rounded-md px-2 text-[13px] font-bold uppercase">
        {bloodGroup}
      </span>
    </div>
  );
};

export default DonorAvatar;
