import type { Metadata } from "next";
import Image from "next/image";
import { Mail, Phone, MapPin } from "lucide-react";
import SectionLabel from "@/components/shared/SectionLabel";
import ContactForm from "@/components/shared/form/ContactForm";
import HowItWorks from "@/components/public/HomeHowItWorks";

export const metadata: Metadata = {
  title: "Contact us | Nobojagoron",
  description:
    "Questions about donating, requesting blood or using Nobojagoron? Send us a note and we will point you in the right direction.",
};

const OFFICE_ADDRESS = "Chorpara, Mymensingh Sadar, Mymensingh, Bangladesh";
const MAP_EMBED_SRC = `https://maps.google.com/maps?q=${encodeURIComponent(OFFICE_ADDRESS)}&output=embed`;
const MAP_OPEN_HREF = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(OFFICE_ADDRESS)}`;

const contactItems = [
  {
    icon: Mail,
    label: "Email",
    value: "contact@nobojagoronbd.com",
    href: "mailto:contact@nobojagoronbd.com",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "01816434670",
    href: "tel:01816434670",
  },
  {
    icon: MapPin,
    label: "Office address",
    value: OFFICE_ADDRESS,
    href: undefined,
  },
];

const socialLinks = [
  { icon: "/icon/fb.svg", label: "Facebook", href: "#" },
  { icon: "/icon/ins.svg", label: "Instagram", href: "#" },
  { icon: "/icon/lin.svg", label: "LinkedIn", href: "#" },
  { icon: "/icon/x.svg", label: "X", href: "#" },
  { icon: "/icon/ytb.svg", label: "YouTube", href: "#" },
];

const ContactPage = () => {
  return (
    <>
      <section
        className="border-border/35 relative overflow-hidden border-b"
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
        <div className="app-container pt-25 pb-10 md:pt-35 md:pb-16">
          <div className="">
            <SectionLabel>Contact us</SectionLabel>
            <h1 className="">Get in Touch.</h1>
            <p className="mt-3 w-full max-w-175 text-base md:text-lg">
              Have questions about donating blood, requesting help, or using
              Nobojagoron? We’re here to help and guide you every step of the
              way.
            </p>
          </div>
        </div>
      </section>

      {/* contact information  */}
      <section className="border-border border-b">
        <div className="app-container grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-0">
          {/* information */}
          <div className="lg:pr-10">
            <SectionLabel>Contact information</SectionLabel>
            <h2>Reach us directly</h2>
            <ul className="divide-border border-border mt-5 divide-y border-y">
              {contactItems.map(({ icon: Icon, label, value, href }) => {
                const content = (
                  <>
                    <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                      <Icon size={19} />
                    </span>

                    <span className="min-w-0">
                      <span className="p12 block">{label}</span>

                      <span className="text-text-primary mt-0.5 block text-sm font-medium">
                        {value}
                      </span>
                    </span>
                  </>
                );
                return (
                  <li key={label}>
                    {href ? (
                      <a href={href} className="flex items-center gap-3.5 py-4">
                        {content}
                      </a>
                    ) : (
                      <div className="flex items-center gap-3.5 py-4">
                        {content}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            {/* Social Media */}
            <p className="p12 mt-5">Social media links</p>
            <ul className="mt-2.5 flex flex-wrap gap-2.5">
              {socialLinks.map(({ icon, label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="bg-surface border-border hover:bg-primary flex size-10 items-center justify-center rounded-lg border transition-colors duration-200"
                  >
                    <Image
                      src={icon}
                      alt={label}
                      width={20}
                      height={20}
                      unoptimized
                      className="size-5 object-contain"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-border lg:border-l lg:pl-10">
            <ContactForm />
          </div>
        </div>
      </section>

      <div className="border-border border-b">
        <HowItWorks />
      </div>

      <section>
        <div className="app-container">
          <SectionLabel>Find us</SectionLabel>

          <h2 className="mb-6 md:mb-8">Visit our office</h2>

          <div className="border-border overflow-hidden rounded-[20px] border">
            <iframe
              src={MAP_EMBED_SRC}
              title="Nobojagoron office location"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="h-72 w-full md:h-96"
            />
          </div>

          <a
            href={MAP_OPEN_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-primary mt-4 inline-flex items-center gap-1.5 text-sm font-medium"
          >
            <MapPin size={16} className="text-primary" />
            Open in Google Maps
          </a>
        </div>
      </section>
    </>
  );
};

export default ContactPage;
