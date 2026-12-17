import Logo from "@/components/shared/Logo";
import {
  ClipboardCheck,
  Heart,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

const trustPoints: { icon: LucideIcon; title: string; description: string }[] =
  [
    {
      icon: ShieldCheck,
      title: "Verified profiles",
      description: "Phone and email checked",
    },
    {
      icon: ClipboardCheck,
      title: "Moderated requests",
      description: "Reviewed before going live",
    },
    {
      icon: Heart,
      title: "Free, always",
      description: "No fees, no paid donors",
    },
  ];

const Showcase = () => {
  return (
    <div className="border-border bg-secondary-bg relative hidden w-full flex-col items-start justify-start gap-5 overflow-hidden border-r p-12 md:flex md:w-1/2">
      <div className="bg-primary/5 pointer-events-none absolute inset-0" />

      <div className="relative flex w-full flex-1 flex-col items-start gap-5">
        <Logo />

        <div className="animate-slide-up mt-2 w-full text-start">
          <h2 className="font-bold">
            Be someone&apos;s <br />
            <span className="from-primary to-primary/50 bg-linear-to-r bg-clip-text text-transparent">
              reason for hope.
            </span>
          </h2>

          <ul className="divide-border border-border mt-6 divide-y border-t">
            {trustPoints.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-center gap-3 py-3">
                <Icon size={20} className="text-primary shrink-0" />
                <div>
                  <h4 className="text-sm">{title}</h4>
                  <p className="p12">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-border mt-auto w-full border-t pt-4">
          <p className="p14 hidden md:block">
            Designed &amp; Developed by{" "}
            <a
              target="_blank"
              rel="noopener noreferrer"
              href="https://alaminhere.com"
              className="p14 text-primary underline"
            >
              Md. Al-Amin
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Showcase;
