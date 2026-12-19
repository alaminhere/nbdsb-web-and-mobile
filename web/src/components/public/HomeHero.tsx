import Link from "next/link";
import Button from "@/components/ui/button";
import BloodHeart from "@/components/ui/BloodHeart";
import RequestStatusBadge from "@/components/shared/dashboard/RequestStatusBadge";
import ProgressBar from "@/components/shared/ProgressBar";

const Hero = () => {
  return (
    <section
      className="relative overflow-hidden"
      style={{
        background: `
      radial-gradient(
        ellipse 60% 70% at 78% 40%,
        color-mix(in srgb, var(--primary) 16%, transparent),
        transparent 70%
      ),
      var(--background)
    `,
      }}
    >
      <div className="app-container mx-auto grid w-full grid-cols-1 items-center gap-10 pt-25 pb-10 md:grid-cols-[1.05fr_0.95fr] md:gap-14 md:pt-35 md:pb-24">
        {/* left content */}

        <div className="">
          <span className="border-border bg-surface-hover text-text-primary mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs">
            <span className="bg-success size-2 rounded-full"> {""}</span>
            4,915 donors available right now
          </span>
          <h1>
            Blood, found in <span className="text-error">minutes.</span> Not
            hours.
          </h1>
          <p className="mt-3 mb-4 w-full max-w-135 text-base md:mt-6 md:mb-9 md:text-lg">
            Bangladesh&apos;s verified donor network. Post a request, reach
            matching donors near your hospital, and track every donation from
            first call to thank-you.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link href="/donors">
              <Button>
                Find a Donor
                <BloodHeart size={18} />
              </Button>
            </Link>
            <Button variant="secondary">Become a Donor</Button>
          </div>

          <div className="border-border mt-11 flex flex-wrap gap-x-9 gap-y-6 border-t pt-7">
            <div>
              <h3>12,480</h3>
              <p className="p12">Verified donors</p>
            </div>
            <div>
              <h3>64</h3>
              <p className="p12">Districts covered</p>
            </div>
            <div>
              <h3>2,741</h3>
              <p className="p12">Lives supported</p>
            </div>
          </div>
        </div>

        {/* right */}

        <ol className="mx-auto w-full max-w-130">
          {/*   critical request */}
          <li className="group flex gap-3">
            <div className="hidden flex-col items-center sm:flex">
              <span className="border-primary text-primary flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold">
                1
              </span>
              <span className="bg-border my-1 w-px flex-1 group-last:hidden" />
            </div>

            <div className="min-w-0 flex-1 pb-3 group-last:pb-0">
              <div className="border-border bg-secondary-bg rounded-2xl border p-4 shadow-lg md:p-5">
                <div className="flex items-center justify-between gap-3">
                  <RequestStatusBadge
                    label="Critical request"
                    variant="critical"
                  />
                  <span className="p12 text-text-muted">Posted 8 min ago</span>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <span className="bg-primary text-text-primary flex size-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold">
                    B+
                  </span>

                  <div className="min-w-0">
                    <h3 className="text-text-primary text-lg font-bold">
                      Rahima Khatun
                    </h3>
                    <p className="p14 truncate">
                      Dhaka Medical College Hospital
                    </p>
                  </div>
                </div>

                <div className="border-border mt-3.5 flex items-center justify-between gap-3 border-t pt-3">
                  <span className="p12">
                    Units{" "}
                    <b className="text-text-primary ml-1 text-sm">2 bags</b>
                  </span>
                  <span className="p12">
                    Needed by{" "}
                    <b className="text-text-primary ml-1 text-sm">
                      Today, 6 PM
                    </b>
                  </span>
                </div>
              </div>
            </div>
          </li>

          {/*  donors notified */}
          <li className="group flex gap-3">
            <div className="hidden flex-col items-center sm:flex">
              <span className="border-primary text-primary flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold">
                2
              </span>
              <span className="bg-border my-1 w-px flex-1 group-last:hidden" />
            </div>

            <div className="min-w-0 flex-1 pb-3 group-last:pb-0">
              <div className="border-border bg-surface rounded-2xl border p-4 shadow-lg">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-text-muted text-[13px]">Donors notified</p>
                  <h3 className="text-text-primary text-xl font-bold">
                    38 nearby
                  </h3>
                </div>

                <div className="mt-2.5">
                  <ProgressBar value={72} />
                </div>

                <p className="p12 mt-2">27 viewed · 5 responded</p>
              </div>
            </div>
          </li>

          {/*   donor confirmation */}
          <li className="group flex gap-3">
            <div className="hidden flex-col items-center sm:flex">
              <span className="bg-primary text-text-primary flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold">
                3
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="border-border bg-surface rounded-2xl border p-4">
                <div className="flex items-center gap-3">
                  <span className="bg-border text-accent flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-medium">
                    TH
                  </span>

                  <div className="min-w-0">
                    <h4 className="text-text-primary truncate text-[15px]">
                      Tanvir Hasan
                    </h4>
                    <p className="p12">Mirpur, Dhaka · 2.1 km</p>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  <span className="bg-success size-2 rounded-full" />
                  <p className="text-success text-[13px] font-medium">
                    Confirmed. On the way
                  </p>
                </div>
              </div>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
};

export default Hero;
