import SectionLabel from "../shared/SectionLabel";

const DonationHero = () => {
  return (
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
      <div className="app-container pt-25 pb-10 md:pt-30">
        <div className="">
          <SectionLabel>Donation activity</SectionLabel>
          <h1 className="">Community Blood Donations</h1>
          <p className="mt-3 w-full max-w-175 text-base md:text-lg">
            Each card highlights a community donation, including who donated,
            when and where, and their shared note.
          </p>
        </div>
      </div>
    </section>
  );
};

export default DonationHero;
