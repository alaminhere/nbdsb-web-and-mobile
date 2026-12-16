import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Check, MapPin, ShieldCheck, Users } from "lucide-react";
import SectionLabel from "@/components/shared/SectionLabel";
import ProgressBar from "@/components/shared/ProgressBar";
import Button from "@/components/ui/button";
import BloodHeart from "@/components/ui/BloodHeart";

type ActivityStatus = "ongoing" | "upcoming" | "completed";

const STATUS: Record<ActivityStatus, { label: string; className: string }> = {
  ongoing: { label: "Ongoing", className: "bg-success-bg text-success" },
  upcoming: { label: "Upcoming", className: "bg-info-bg text-info" },
  completed: {
    label: "Completed",
    className: "bg-surface-hover text-text-muted",
  },
};

const activity = {
  status: "completed" as ActivityStatus,
  featuredLabel: "Featured activity",
  title: "Mymensingh Zainul Abedin Park Blood Donation Camp",
  description:
    "Volunteer nurses collect one bag per donor in about 20 minutes. Every donor gets a free health check, a snack and a thank-you card to share.",
  organizer: "Nobojagoron Volunteers",
  venue: "Zainul Abedin Park, Mymensingh",
  date: "14 June 2024",
  time: "9:00 AM–4:00 PM",
  eligibility: "Age 18–60, weight over 50 kg",
  checklist: [
    "Bring a valid ID",
    "Eat a light meal and drink water first",
    "Wait 90 days since your last donation",
  ],
  capacity: 200,
  registered: 128,
};

const ActivityDetails = () => {
  const {
    status,
    featuredLabel,
    title,
    description,
    organizer,
    venue,
    date,
    time,
    eligibility,
    checklist,
    capacity,
    registered,
  } = activity;

  const slotsLeft = Math.max(0, capacity - registered);
  const percent = Math.min(100, Math.round((registered / capacity) * 100));
  const closed = status === "completed" || slotsLeft === 0;
  const dateTime = `${date}, ${time}`;

  const details = [
    { icon: CalendarDays, label: "Date and time", value: dateTime },
    { icon: MapPin, label: "Venue", value: venue },
    { icon: Users, label: "Organizer", value: organizer },
    { icon: ShieldCheck, label: "Eligibility", value: eligibility },
  ];

  return (
    <section className="bg-secondary-bg">
      <div className="app-container bg-secondary-bg">
        <SectionLabel>Activity details</SectionLabel>
        <h2 className="mb-6 md:mb-8">Everything you need before you go</h2>

        <div className="border-border bg-surface overflow-hidden rounded-[20px] border">
          {/* header band */}
          <div className="border-border bg-secondary-bg flex items-start gap-4 border-b p-4 sm:p-5 md:gap-5 md:p-6">
            <div className="border-border bg-surface size-16 shrink-0 overflow-hidden rounded-full border sm:size-20 md:size-21">
              <Image
                src="/image/logo_v1_.png"
                alt="Nobojagoron"
                width={84}
                height={84}
                priority
                className="size-full object-contain p-1.5 sm:p-2"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium ${STATUS[status].className}`}
                >
                  <span className="size-1.5 rounded-full bg-current" />
                  {STATUS[status].label}
                </span>
                <span className="p12">{featuredLabel}</span>
              </div>

              <p className="p12 mt-2.5 uppercase sm:mt-3">Organized by</p>
              <h3 className="mt-0.5">{organizer}</h3>

              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
                <p className="p12 flex items-center gap-1.5">
                  <MapPin size={14} className="shrink-0" />
                  {venue}
                </p>
                <p className="p12 flex items-center gap-1.5">
                  <CalendarDays size={14} className="shrink-0" />
                  {dateTime}
                </p>
              </div>
            </div>
          </div>
          {/* body */}
          <div className="grid grid-cols-1 gap-8 p-5 md:p-6 lg:grid-cols-[1.4fr_1fr] lg:gap-0">
            {/* left */}
            <div className="lg:pr-7">
              <h3>{title}</h3>
              <p className="p15 mt-2">{description}</p>

              <dl className="divide-border border-border mt-4 divide-y border-y text-sm">
                {details.map(({ icon: Icon, label, value }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <dt className="text-text-muted flex shrink-0 items-center gap-2">
                      <Icon size={15} />
                      {label}
                    </dt>
                    <dd className="text-text-primary text-right font-medium">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              <h4 className="mt-6">Before you come</h4>
              <ul className="mt-3 space-y-2.5">
                {checklist.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <Check size={16} className="text-success shrink-0" />
                    <p>{item}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* right: join */}
            <div className="border-border lg:border-l lg:pl-7">
              <p className="text-accent p12 uppercase">Join this activity</p>

              <p className="text-text-primary mt-2.5 text-3xl leading-none font-extrabold">
                {registered}
                <span className="text-text-muted ml-1.5 text-[15px] font-normal">
                  / {capacity} donors
                </span>
              </p>

              <div className="mt-3">
                <ProgressBar value={percent} />
              </div>

              <p className="p12 mt-2">
                {closed
                  ? "Registration is closed"
                  : `${slotsLeft} slots left · walk-ins welcome`}
              </p>

              {closed ? (
                <Button
                  type="button"
                  variant="secondary"
                  disabled
                  className="mt-5 w-full"
                >
                  Registration closed
                </Button>
              ) : (
                // TODO: আসল রেজিস্ট্রেশন পেজের লিংক বসাও
                <Link href="/signup" className="mt-5 block">
                  <Button className="w-full">
                    Register to Donate <BloodHeart size={18} />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ActivityDetails;
