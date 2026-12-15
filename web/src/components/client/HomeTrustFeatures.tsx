import clsx from "clsx";
import { ClipboardCheck, Heart, Lock, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface TrustFeature {
  icon: LucideIcon;
  title: string;
  description: string;
}

const features: TrustFeature[] = [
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
    icon: Lock,
    title: "Private by default",
    description: "Contact shared with consent",
  },
  {
    icon: Heart,
    title: "Free, always",
    description: "No fees, no paid donors",
  },
];

const TrustFeatures = ({ className }: { className?: string }) => {
  return (
    <section className="border-border bg-secondary-bg border-y">
      <div className={clsx("mx-auto w-full max-w-7xl px-4", className)}>
        <div className="grid grid-cols-2 md:grid-cols-4">
          {features.map(({ icon: Icon, title, description }, index) => (
            <div
              key={title}
              className={clsx(
                "border-border p-5 md:p-6",
                index % 2 === 1 && "border-l",
                index >= 2 && "border-t",
                "md:border-t-0",
                index === 0 ? "md:border-l-0" : "md:border-l",
              )}
            >
              <span className="bg-primary/10 text-primary mb-3.5 flex size-10 items-center justify-center rounded-xl">
                <Icon size={20} />
              </span>

              <h4>{title}</h4>
              <p className="mt-1">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustFeatures;
