import Image from "next/image";
import Link from "next/link";

const Logo = () => {
  return (
    <Link
      href="/"
      aria-label="Nobojagoron Blood Donation Home"
      className="group bg-surface border-border hover:border-border-hover inline-flex items-center gap-2.5 rounded-full border py-1 pr-4 pl-1.5 transition-colors"
    >
      <span className="bg-primary/10 flex size-9 shrink-0 items-center justify-center rounded-full">
        <Image
          src="/image/logo_v1_.png"
          width={40}
          height={40}
          alt="Nobojagoron"
          priority
          className="size-6 object-contain"
        />
      </span>

      <span className="text-text-primary text-[15px] leading-tight font-bold tracking-tight">
        Nobojagoron
      </span>
    </Link>
  );
};

export default Logo;
