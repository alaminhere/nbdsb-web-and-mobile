import type { Metadata } from "next";
import SectionLabel from "@/components/shared/SectionLabel";
import DonorCTA from "@/components/client/HomeDonorCTA";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | Nobojagoron",
  description:
    "Find answers to common questions about Nobojagoron, blood donation, donor registration, blood requests, and using our platform.",
};

const faqs = [
  {
    category: "General",
    questions: [
      {
        question: "What is Nobojagoron?",
        answer:
          "Nobojagoron is a community-driven platform that connects voluntary blood donors with people who need blood. Our goal is to make finding donors and sharing blood donation requests easier across Bangladesh.",
      },
      {
        question: "Is Nobojagoron free to use?",
        answer:
          "Yes. Nobojagoron is a free platform. We do not charge users for creating accounts, finding donors, or posting blood requests. Blood donation should always remain voluntary.",
      },
      {
        question: "Who can use Nobojagoron?",
        answer:
          "People who need blood, voluntary blood donors, and community members who want to support blood donation can use Nobojagoron, subject to our platform requirements.",
      },
      {
        question: "Is Nobojagoron a hospital or blood bank?",
        answer:
          "No. Nobojagoron is a platform that helps connect donors and people in need. We do not collect, store, test, or distribute blood, and we do not replace hospitals or medical professionals.",
      },
    ],
  },
  {
    category: "Donor Registration",
    questions: [
      {
        question: "How can I become a blood donor?",
        answer:
          "Create an account on Nobojagoron and complete your donor profile with the necessary information, including your blood group and location. Keep your profile updated so people can find relevant donor information.",
      },
      {
        question: "Can I update my donor information?",
        answer:
          "Yes. You can update your available profile information whenever your contact details, location, or donation availability changes.",
      },
      {
        question: "How can I know if someone needs my blood group?",
        answer:
          "You can explore blood requests on the platform and check whether a request matches your blood group and location. You may then contact the requester if you are willing and eligible to donate.",
      },
      {
        question: "Can I stop receiving blood donation requests?",
        answer:
          "You can update your donor availability or contact us for help managing your donor profile, depending on the options currently available on the platform.",
      },
    ],
  },
  {
    category: "Blood Requests",
    questions: [
      {
        question: "How can I request blood?",
        answer:
          "Sign in to your account and submit a blood request with the required information, such as blood group, number of units, hospital, location, and the date blood is needed.",
      },
      {
        question: "What information should I provide in a blood request?",
        answer:
          "Provide accurate and relevant details, including the patient's information, required blood group, units needed, hospital name, location, contact number, and required date. Avoid sharing unnecessary personal information.",
      },
      {
        question: "How can I find donors for my request?",
        answer:
          "After publishing your request, you can explore relevant donor profiles and connect with potential donors using the contact or communication features available on Nobojagoron.",
      },
      {
        question: "Can I update or close a blood request?",
        answer:
          "You should keep your request status up to date. If blood is no longer needed, update or close the request using the available options so other users do not respond unnecessarily.",
      },
      {
        question: "What should I do if I no longer need blood?",
        answer:
          "Update the request status as soon as possible. If you cannot update it yourself, contact the Nobojagoron support team for assistance.",
      },
    ],
  },
  {
    category: "Donation and Safety",
    questions: [
      {
        question: "Does Nobojagoron guarantee that I will find a donor?",
        answer:
          "No. Nobojagoron helps people discover and connect with potential donors, but we cannot guarantee donor availability or a successful donation.",
      },
      {
        question: "Who decides whether someone is eligible to donate blood?",
        answer:
          "Blood donation eligibility depends on medical factors. A qualified healthcare professional or authorized blood donation center should assess donor eligibility before donation.",
      },
      {
        question: "Should I pay someone for donating blood?",
        answer:
          "Nobojagoron promotes voluntary blood donation. We do not support buying or selling blood through the platform. Any donation should follow applicable laws and medical guidelines.",
      },
      {
        question: "How can I report suspicious activity?",
        answer:
          "If you notice false requests, misleading information, harassment, or suspicious behavior, contact our support team with relevant details so the matter can be reviewed.",
      },
    ],
  },
  {
    category: "Account and Support",
    questions: [
      {
        question: "I cannot access my account. What should I do?",
        answer:
          "Check that you are using the correct login information. If you still cannot access your account, contact our support team for assistance.",
      },
      {
        question: "How can I contact Nobojagoron?",
        answer:
          "You can reach us through our Contact page, email us at contact@nobojagoronbd.com, or call 01816434670.",
      },
      {
        question: "How can I delete my account?",
        answer:
          "If you want to delete your account, contact our support team. We will guide you through the available account deletion process and any applicable data retention requirements.",
      },
      {
        question: "Where can I read the platform policies?",
        answer:
          "You can visit our Terms and Conditions and Privacy Policy pages to learn more about platform rules and how your personal information is handled.",
      },
    ],
  },
];

export default function FAQPage() {
  return (
    <main>
      {/* Hero */}
      <section className="border-border/30 relative overflow-hidden border-b">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 80% at 50% -20%, color-mix(in srgb, var(--primary) 10%, transparent), transparent)",
          }}
        />

        <div className="app-container relative pt-25 pb-10 md:pt-35 md:pb-14">
          <SectionLabel>Support</SectionLabel>

          <h1 className="mt-3 text-[36px] leading-tight font-bold tracking-tight md:text-[48px] lg:text-[56px]">
            Frequently Asked Questions
          </h1>

          <p className="mt-3 w-full max-w-175 text-base leading-relaxed md:text-lg">
            Find answers to common questions about Nobojagoron, blood donation,
            donor registration, and how our community works.
          </p>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="app-container pt-2 pb-6 md:pt-4 md:pb-8">
        <div className=" ">
          {faqs.map((group, groupIndex) => (
            <section
              key={group.category}
              className="border-border border-t py-8 first:border-t-0 md:py-9"
            >
              <div className="flex items-start gap-4">
                <span className="text-primary pt-0.5 text-base font-extrabold">
                  {String(groupIndex + 1).padStart(2, "0")}
                </span>

                <div className="min-w-0 flex-1">
                  <h2 className="text-[22px] leading-snug font-semibold md:text-[26px]">
                    {group.category}
                  </h2>

                  <div className="mt-5 space-y-6">
                    {group.questions.map((faq) => (
                      <article key={faq.question}>
                        <h3 className="text-base leading-relaxed font-semibold md:text-lg">
                          {faq.question}
                        </h3>

                        <p className="p15 mt-2 leading-[1.75]">{faq.answer}</p>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>
      </section>

      <DonorCTA />
    </main>
  );
}
