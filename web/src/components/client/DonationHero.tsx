import SectionLabel from "../shared/SectionLabel";

const DonationHero = () => {
  return (
    <section className="bg-secondary-bg">
      <div className="app-container pt-25 pb-10 md:pt-30">
        <div className="">
          <SectionLabel>Donation activity</SectionLabel>
          <h2 className="">Community Blood Donations</h2>
          <p className="mt-2 mb-9 w-full max-w-135 text-sm md:text-base">
            Each card highlights a community donation, including who donated,
            when and where, and their shared note.
          </p>
        </div>
      </div>
    </section>
  );
};

export default DonationHero;
