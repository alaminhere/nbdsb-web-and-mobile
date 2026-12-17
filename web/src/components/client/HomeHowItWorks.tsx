import SectionLabel from "@/components/shared/SectionLabel";

const steps = [
  {
    number: "01",
    title: "Find what you need",
    description:
      "Explore the platform to find blood donors, discover community activities, or learn how you can help someone in need.",
    points: ["Explore the platform", "Find relevant information"],
  },
  {
    number: "02",
    title: "Connect with the community",
    description:
      "Create an account, share your needs, or connect with voluntary blood donors and other members of the community.",
    points: ["Create your profile", "Connect with others"],
  },
  {
    number: "03",
    title: "Make a difference",
    description:
      "Take action by donating blood, responding to requests, or participating in community activities. Every effort counts.",
    points: ["Help someone in need", "Support the community"],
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
