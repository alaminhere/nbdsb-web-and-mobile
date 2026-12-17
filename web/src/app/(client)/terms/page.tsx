import type { Metadata } from "next";
import SectionLabel from "@/components/shared/SectionLabel";
import DonorCTA from "@/components/client/HomeDonorCTA";

export const metadata: Metadata = {
  title: "Terms and Conditions | Nobojagoron",
  description:
    "Read the terms and conditions for using Nobojagoron, including user responsibilities, blood donation requests, privacy and platform guidelines.",
};

const sections = [
  {
    title: "Acceptance of Terms",
    paragraphs: [
      "Welcome to Nobojagoron. By accessing or using our platform, you agree to follow these Terms and Conditions. If you do not agree with any part of these terms, please discontinue using the platform.",
      "These terms should be read together with our Privacy Policy and any other guidelines published on Nobojagoron.",
    ],
  },
  {
    title: "Eligibility and Account Registration",
    paragraphs: [
      "You must meet the minimum legal age requirements applicable in your location to create and use an account. When registering, you agree to provide accurate and up-to-date information.",
      "You are responsible for maintaining the security of your account credentials and for all activities carried out through your account. Please notify us if you suspect unauthorized access.",
    ],
  },
  {
    title: "User Responsibilities",
    paragraphs: [
      "Every user is expected to use Nobojagoron honestly, responsibly and respectfully. You must provide truthful information, keep your profile updated and communicate respectfully with other members.",
      "You must not misuse the platform, share misleading information or engage in activities that may put other users at risk.",
    ],
  },
  {
    title: "Blood Donation Requests",
    paragraphs: [
      "When creating a blood request, you must provide accurate information, including patient details, blood group, hospital, required units and the expected date of donation.",
      "Requests may be reviewed, updated, approved, rejected or removed when necessary. Submitting a request does not guarantee donor availability or ensure that blood will be found within a particular timeframe.",
    ],
  },
  {
    title: "Donor Responsibilities and Eligibility",
    paragraphs: [
      "Blood donation through Nobojagoron is entirely voluntary. Donors should make sure they meet the applicable donation requirements and follow the advice of qualified medical professionals.",
      "Any blood donation eligibility information available on the platform is for general guidance only and does not replace professional medical advice. Buying or selling blood or accepting payment for a donation is strictly prohibited.",
    ],
  },
  {
    title: "Request Review and Moderation",
    paragraphs: [
      "Nobojagoron may review submitted blood requests to help maintain the quality and safety of the platform. Moderators may approve, reject, request changes to or remove requests when appropriate.",
      "A review by a moderator does not constitute medical verification, legal verification or a guarantee that the information provided by a user is accurate.",
    ],
  },
  {
    title: "Prohibited Activities",
    paragraphs: [
      "Users must not create fake or misleading accounts, submit fraudulent blood requests, impersonate others, harass members, spread harmful content or misuse another person's information.",
      "Buying or selling blood, requesting paid donations, sending spam, collecting contact information without permission or attempting to exploit the platform is prohibited.",
      "We reserve the right to investigate suspected misuse and take appropriate action to protect our community.",
    ],
  },
  {
    title: "Privacy and Personal Information",
    paragraphs: [
      "Your personal information is handled in accordance with our Privacy Policy. By using Nobojagoron, you acknowledge that certain information may be used to operate the platform and facilitate connections between users.",
      "Do not publicly share sensitive information such as medical records, government identification numbers or private documents. Always respect the privacy and personal information of other members.",
    ],
  },
  {
    title: "Notifications and Communications",
    paragraphs: [
      "Nobojagoron may send relevant notifications about blood requests, donor responses, account activity, platform updates and important security information.",
      "Notification availability and preferences may depend on the features and settings provided by the platform. Essential service or security communications may still be delivered when necessary.",
    ],
  },
  {
    title: "Platform Availability",
    paragraphs: [
      "We aim to provide a reliable and accessible service, but uninterrupted availability cannot be guaranteed. The platform may occasionally experience maintenance, technical issues or temporary interruptions.",
      "Features, services and platform content may be updated, modified, suspended or discontinued when necessary.",
    ],
  },
  {
    title: "Disclaimer and Limitation of Liability",
    paragraphs: [
      "Nobojagoron is a platform designed to connect voluntary blood donors with people in need. We do not operate blood banks, collect or supply donated blood, or provide medical services.",
      "We cannot guarantee the availability, eligibility or suitability of any donor, nor can we guarantee the outcome of arrangements made between users. All donation-related medical decisions should be made with qualified healthcare professionals.",
      "To the extent permitted by applicable law, Nobojagoron shall not be liable for losses arising from user-provided information, interactions between users or the unavailability of the platform.",
    ],
  },
  {
    title: "Account Suspension and Termination",
    paragraphs: [
      "We may restrict, suspend or terminate accounts that violate these terms, provide false information, engage in fraudulent activities or threaten the safety of other users.",
      "You may request account deactivation or deletion through the available account settings or by contacting us. Certain information may be retained where required for legal, security or operational purposes.",
    ],
  },
  {
    title: "Changes to These Terms",
    paragraphs: [
      "We may revise these Terms and Conditions to reflect changes in our services, policies or applicable requirements.",
      "When significant changes are made, we will make reasonable efforts to notify users through the platform. The updated terms will become effective once published.",
    ],
  },
  {
    title: "Contact Information",
    paragraphs: [
      "If you have questions, concerns or feedback regarding these Terms and Conditions, please contact us through our Contact Us page.",
      "Email: contact@nobojagoronbd.com",
      "Address: Chorpara, Mymensingh Sadar, Mymensingh, Bangladesh.",
    ],
  },
];

const TermsPage = () => {
  return (
    <>
      {/* hero */}
      <section
        className="border-border/30 relative overflow-hidden border-b"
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
        <div className="app-container pt-25 pb-10 md:pt-35 md:pb-14">
          <SectionLabel>Legal</SectionLabel>
          <h1 className="text-[36px] md:text-[48px] lg:text-[56px]">
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 w-full max-w-175 text-base md:text-lg">
            By using Nobojagoron, you agree to these terms. Please take a moment
            to understand your rights, responsibilities and the guidelines that
            help keep our community safe.
          </p>
        </div>
      </section>

      {/* sections */}
      <section className="app-container pt-2 pb-6 md:pt-4 md:pb-8">
        {sections.map((section, index) => {
          const number = String(index + 1).padStart(2, "0");

          return (
            <article
              key={section.title}
              id={`t${index + 1}`}
              className="border-border scroll-mt-24 border-t py-8 first:border-t-0 md:py-9"
            >
              <div className="flex items-baseline gap-3.5">
                <span className="text-primary text-base font-extrabold">
                  {number}
                </span>
                <h2 className="text-[22px] md:text-[26px]">{section.title}</h2>
              </div>

              <div className="mt-3.5 max-w-3xl space-y-3">
                {section.paragraphs.map((text) => (
                  <p key={text} className="p15 leading-[1.75]">
                    {text}
                  </p>
                ))}
              </div>
            </article>
          );
        })}
      </section>

      {/* CTA */}
      <div className="border-border border-t">
        <DonorCTA />
      </div>
    </>
  );
};

export default TermsPage;
