import type { Metadata } from "next";
import SectionLabel from "@/components/shared/SectionLabel";
import DonorCTA from "@/components/public/HomeDonorCTA";

export const metadata: Metadata = {
  title: "About us | Nobojagoron",
  description:
    "Nobojagoron is a community-driven platform connecting voluntary blood donors with people in need across Bangladesh.",
};

const whatWeDo = [
  {
    label: "For families",
    text: "Create a blood request with the patient's details, blood group, hospital and required date. Connect with potential donors who may be able to help.",
  },
  {
    label: "For donors",
    text: "Join the community, keep your donor profile updated and respond to blood requests that match your blood group and location.",
  },
];

const promises = [
  "We encourage responsible and voluntary blood donation.",
  "We aim to make finding and connecting with donors easier.",
  "We handle personal information with care and respect.",
  "Our platform is free to use. We do not support paid donations.",
];

const numbers = [
  { label: "Registered donors", value: "12,480" },
  { label: "Districts covered", value: "64" },
  { label: "Blood requests", value: "3,206" },
  { label: "Community donations", value: "2,741" },
];

const AboutPage = () => {
  return (
    <>
      {/* hero */}
      <section
        className="border-border/30 relative overflow-hidden border-b"
        style={{
          background: `
      radial-gradient(
        ellipse 55% 80% at 85% 30%,
        color-mix(in srgb, var(--primary) 14%, transparent),
        transparent 70%
      ),
      var(--background)
    `,
        }}
      >
        <div className="app-container pt-25 pb-10 md:pt-35 md:pb-14">
          <SectionLabel>About Us</SectionLabel>
          <h1 className="text-[36px] md:text-[48px] lg:text-[56px]">
            Connecting donors. Saving lives.
          </h1>
          <p className="mt-3 w-full max-w-175 text-base md:text-lg">
            Nobojagoron brings voluntary blood donors and people in need
            together through one community-driven platform. Because every
            donation can make a difference.
          </p>
        </div>
      </section>

      {/* sections */}
      <section className="app-container pt-2 pb-6 md:pt-4 md:pb-8">
        {/* why */}
        <article
          id="why"
          className="border-border scroll-mt-24 border-t py-8 first:border-t-0 md:py-9"
        >
          <div className="flex items-baseline gap-3.5">
            <span className="text-primary text-base font-extrabold">01</span>
            <h2 className="text-[22px] md:text-[26px]">Why we exist</h2>
          </div>

          <div className="mt-3.5 space-y-3">
            <p className="p15 leading-[1.75]">
              Finding blood during an emergency can be stressful. Families often
              depend on phone calls, social media posts and personal connections
              to find someone willing to donate.
            </p>
            <p className="p15 leading-[1.75]">
              Nobojagoron aims to make that search easier by bringing blood
              requests and voluntary donors together in one accessible community
              platform.
            </p>
          </div>
        </article>

        {/* what */}
        <article
          id="what"
          className="border-border scroll-mt-24 border-t py-8 md:py-9"
        >
          <div className="flex items-baseline gap-3.5">
            <span className="text-primary text-base font-extrabold">02</span>
            <h2 className="text-[22px] md:text-[26px]">What we do</h2>
          </div>

          <dl className="divide-border border-border mt-4 divide-y border-y">
            {whatWeDo.map((item) => (
              <div
                key={item.label}
                className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-[110px_1fr] sm:gap-4"
              >
                <dt className="text-text-muted text-sm">{item.label}</dt>
                <dd>
                  <p>{item.text}</p>
                </dd>
              </div>
            ))}
          </dl>
        </article>

        {/* promise */}
        <article
          id="promise"
          className="border-border scroll-mt-24 border-t py-8 md:py-9"
        >
          <div className="flex items-baseline gap-3.5">
            <span className="text-primary text-base font-extrabold">03</span>
            <h2 className="text-[22px] md:text-[26px]">Our commitment</h2>
          </div>

          <ol className="divide-border border-border mt-4 divide-y border-y">
            {promises.map((item, index) => (
              <li key={item} className="flex items-center gap-3.5 py-3.5">
                <span className="border-primary text-primary flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold">
                  {index + 1}
                </span>
                <span className="text-text-primary text-sm">{item}</span>
              </li>
            ))}
          </ol>
        </article>

        {/* numbers */}
        <article
          id="numbers"
          className="border-border scroll-mt-24 border-t py-8 md:py-9"
        >
          <div className="flex items-baseline gap-3.5">
            <span className="text-primary text-base font-extrabold">04</span>
            <h2 className="text-[22px] md:text-[26px]">Our impact</h2>
          </div>

          <dl className="divide-border border-border mt-4 divide-y border-y text-sm">
            {numbers.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 py-3"
              >
                <dt className="text-text-muted">{item.label}</dt>
                <dd className="text-text-primary font-medium">{item.value}</dd>
              </div>
            ))}
          </dl>
        </article>
      </section>

      {/* CTA */}
      <div className="border-border border-t">
        <DonorCTA />
      </div>
    </>
  );
};

export default AboutPage;
