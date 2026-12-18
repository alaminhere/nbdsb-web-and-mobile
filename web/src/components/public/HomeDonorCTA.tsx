import BloodHeart from "@/components/ui/BloodHeart";
import Button from "@/components/ui/button";
import Link from "next/link";

const DonorCTA = () => {
  return (
    <section className="app-container py-6 md:py-22">
      <div className="border-border bg-surface relative overflow-hidden rounded-2xl border p-5 md:rounded-3xl md:p-12">
        <div className="bg-primary/25 pointer-events-none absolute -top-32 -right-20 size-60 rounded-full blur-[100px] md:size-80" />

        <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-16">
          {/* left big number */}
          <div>
            <p className="font-heading text-primary text-5xl leading-none font-extrabold tracking-tight md:text-7xl">
              12,000
            </p>
            <p className="text-text-primary mt-2 text-base md:mt-3 md:text-lg">
              donors across all 64 districts
            </p>

            <div className="bg-border mt-4 h-px w-full md:mt-6" />

            <p className="mt-3 max-w-md md:mt-4">
              Your one small act can make a life-changing difference.
            </p>
          </div>

          {/* right  message and action */}
          <div>
            <span className="border-primary/20 bg-danger-bg text-danger inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold tracking-wide md:px-4 md:py-2">
              BE SOMEONE&apos;S HOPE
            </span>

            <h2 className="mt-4 text-[26px] md:mt-5 md:text-[38px]">
              Your next donation can be someone&apos;s{" "}
              <span className="text-error">second chance.</span>
            </h2>

            <Link href="/signup" className="mt-6 inline-block w-full md:mt-8">
              <Button className="w-full md:w-fit">
                Register as a Donor <BloodHeart />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DonorCTA;
