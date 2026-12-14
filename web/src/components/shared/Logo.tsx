import Image from 'next/image';
import Link from 'next/link';

const Logo = () => {
  return (
    <Link
      href="/"
      aria-label="Nobojagoron Home"
      className="group inline-flex items-center gap-2.5"
    >
      <Image
        src="/image/logo_v1_.png"
        width={40}
        height={40}
        alt="Nobojagoron"
        priority
        className="size-9 object-contain"
      />

      <span className="flex flex-col gap-0.5">
        <span className="text-base leading-tight font-bold tracking-tight text-text-primary">
          Nobojagoron
        </span>

        <span className="text-[10px] leading-tight font-medium tracking-widest text-text-muted">
          BLOOD DONATION
        </span>
      </span>
    </Link>
  );
};

export default Logo;
