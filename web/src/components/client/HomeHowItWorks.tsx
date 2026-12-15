import SectionLabel from "@/components/shared/SectionLabel";

const steps = [
  {
    number: "01",
    title: "Post a request",
    description:
      "Fill in the patient's name, hospital, blood group, units needed and the deadline. A moderator verifies every request within the hour, so donors can respond with confidence.",
    points: ["Patient details", "Hospital and blood group", "Deadline"],
  },
  {
    number: "02",
    title: "Donors respond",
    description:
      "Matching donors nearby are notified about your request. They can message you directly from the inbox, so you can agree on the time and place together.",
    points: ["Nearby donors notified", "Direct inbox messages"],
  },
  {
    number: "03",
    title: "Donate and share",
    description:
      "Once the donation is done, confirm it and it is logged to your history. You can also share it on the community feed to inspire others to donate.",
    points: ["Saved to your history", "Shared on the community feed"],
  },
];

const HowItWorks = () => {
  return (
    <section className="bg-secondary-bg">
      <div className="app-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionLabel>How it works</SectionLabel>
            <h2>From request to donation in three steps</h2>
          </div>

          <ol>
            {steps.map((step) => (
              <li key={step.number} className="group flex gap-4 md:gap-5">
                <div className="flex flex-col items-center">
                  <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold">
                    {step.number}
                  </span>
                  <span className="bg-border my-2 w-px flex-1 group-last:hidden" />
                </div>

                <div className="pb-8 group-last:pb-0">
                  <h4 className="pt-2">{step.title}</h4>
                  <p className="mt-2">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
