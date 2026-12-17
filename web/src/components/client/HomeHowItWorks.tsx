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
        <div className="mb-8 max-w-md md:mb-12">
          <SectionLabel>How it works</SectionLabel>
          <h2>From request to donation in three steps</h2>
        </div>

        <ol className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-8">
          {steps.map((step) => (
            <li
              key={step.number}
              className="border-border relative border-t pt-5 md:pt-6"
            >
              <span className="bg-primary absolute -top-px left-0 h-px w-9" />

              <p className="text-text-muted text-[11px] font-medium tracking-[0.14em] tabular-nums">
                {step.number}
              </p>

              <h4 className="mt-3 text-xl">{step.title}</h4>
              <p className="mt-3">{step.description}</p>

              <p className="p12 mt-4">{step.points.join(" · ")}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
