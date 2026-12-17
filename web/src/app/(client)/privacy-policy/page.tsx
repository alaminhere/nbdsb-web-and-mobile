import type { Metadata } from "next";
import SectionLabel from "@/components/shared/SectionLabel";
import DonorCTA from "@/components/client/HomeDonorCTA";

export const metadata: Metadata = {
  title: "Privacy Policy | Nobojagoron",
  description:
    "Learn how Nobojagoron collects, uses, stores, and protects your personal information when you use our blood donation platform.",
};

const sections = [
  {
    title: "Introduction",
    content: [
      "At Nobojagoron, we respect your privacy and are committed to protecting your personal information. This Privacy Policy explains what information we collect, how we use it, and the choices you have when using our platform.",
      "By accessing or using Nobojagoron, you acknowledge that your information may be handled as described in this policy.",
    ],
  },
  {
    title: "Information We Collect",
    content: [
      "We collect information that helps us operate the platform, connect blood donors with people in need, and maintain a safe community.",
      "Depending on how you use Nobojagoron, this may include:",
    ],
    points: [
      "Account information, such as your name, email address, and phone number.",
      "Donor information, including blood group, location, and donation availability.",
      "Blood request information, such as patient details, hospital name, required blood group, and contact information.",
      "Communication details shared through messages or contact forms.",
      "Basic technical information, such as device type, browser, and usage activity.",
    ],
  },
  {
    title: "How We Use Your Information",
    content: [
      "We use collected information only for purposes related to providing and improving Nobojagoron services.",
    ],
    points: [
      "To create and manage user accounts.",
      "To help people find and contact suitable blood donors.",
      "To publish and manage blood donation requests.",
      "To facilitate communication between users.",
      "To send important account, request, and platform notifications.",
      "To review suspicious activity and maintain platform security.",
      "To improve the reliability and usability of our services.",
    ],
  },
  {
    title: "Donor and Blood Request Visibility",
    content: [
      "Nobojagoron is designed to help people connect for voluntary blood donation. Certain information from donor profiles and blood requests may be visible to other users so they can find relevant information and communicate.",
      "Please avoid sharing unnecessary sensitive personal information in public profiles, blood requests, or community posts. Only provide details that are relevant to your request or donation activity.",
      "We aim to display information responsibly, but users should understand that information shared publicly or with other users may be viewed, copied, or shared by them.",
    ],
  },
  {
    title: "How We Share Information",
    content: [
      "We do not sell your personal information. We may share relevant information only when necessary to operate the platform or provide its services.",
    ],
    points: [
      "With other users when needed to facilitate donor discovery or blood requests.",
      "With trusted service providers that help us operate hosting, communication, or technical services.",
      "When required by applicable law, legal process, or a valid government request.",
      "When necessary to investigate abuse, protect users, or maintain platform security.",
    ],
  },
  {
    title: "Messages and Communications",
    content: [
      "Information you share through the platform's inbox, contact forms, or other communication features may be processed to deliver messages and support interactions.",
      "Please be careful when sharing personal, medical, or contact information in conversations. Do not share information that is not necessary for the purpose of your communication.",
    ],
  },
  {
    title: "Data Storage and Security",
    content: [
      "We take reasonable technical and organizational measures to protect personal information against unauthorized access, alteration, disclosure, or destruction.",
      "However, no online platform or electronic storage system can guarantee absolute security. We encourage users to keep their login credentials private and notify us if they suspect unauthorized access to their accounts.",
    ],
  },
  {
    title: "Data Retention",
    content: [
      "We retain personal information for as long as reasonably necessary to provide our services, maintain platform records, resolve disputes, and meet applicable legal obligations.",
      "Some information may remain in backups or records for a limited period after an account is deleted or deactivated, where necessary for security, operational, or legal purposes.",
    ],
  },
  {
    title: "Your Privacy Choices",
    content: [
      "You have certain choices regarding the personal information associated with your account.",
    ],
    points: [
      "You can review and update available profile information.",
      "You can choose what information you share in public profiles and requests.",
      "You can contact us to request access to, correction of, or deletion of your personal information, subject to applicable requirements.",
      "You can stop using the platform if you no longer wish to maintain an account.",
    ],
  },
  {
    title: "Cookies and Technical Data",
    content: [
      "Nobojagoron may use cookies or similar technologies when necessary to support login sessions, maintain security, remember preferences, and improve platform functionality.",
      "Your browser may allow you to manage or disable cookies. However, some platform features may not work properly if essential cookies are disabled.",
    ],
  },
  {
    title: "Third-Party Services",
    content: [
      "Some platform features may rely on third-party services, such as hosting providers, email delivery services, or map integrations. These services may process limited information as required to provide their functionality.",
      "Their handling of information is governed by their own privacy policies. We encourage you to review those policies when using third-party services.",
    ],
  },
  {
    title: "Children's Privacy",
    content: [
      "Nobojagoron is not intended for individuals who are not legally eligible to use the platform. We do not knowingly collect personal information from children in violation of applicable laws.",
      "If you believe a child has provided personal information to us, please contact us so we can review the matter and take appropriate action.",
    ],
  },
  {
    title: "Changes to This Privacy Policy",
    content: [
      "We may update this Privacy Policy from time to time to reflect changes in our services, practices, or legal requirements.",
      "When changes are made, the updated version will be published on this page. We encourage users to review this page periodically.",
    ],
  },
  {
    title: "Contact Us",
    content: [
      "If you have questions, concerns, or requests regarding this Privacy Policy or how your personal information is handled, please contact us.",
    ],
    points: [
      "Email: contact@nobojagoronbd.com",
      "Phone: 01816434670",
      "Address: Chorpara, Mymensingh Sadar, Mymensingh, Bangladesh.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main>
      {/* hero */}
      <section className="border-border/30 relative overflow-hidden border-b">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 80% at 50% -20%, color-mix(in srgb, var(--primary) 10%, transparent), transparent)",
          }}
        />
        <div className="app-container relative pt-25 pb-10 md:pt-35 md:pb-14">
          <SectionLabel>Legal</SectionLabel>
          <h1 className="mt-3 text-[36px] leading-tight font-bold tracking-tight md:text-[48px] lg:text-[56px]">
            Privacy Policy
          </h1>
          <p className="mt-3 w-full max-w-175 text-base leading-relaxed md:text-lg">
            Your privacy matters to us. Learn how Nobojagoron collects, uses,
            and protects your information while helping people connect through
            voluntary blood donation.
          </p>
        </div>
      </section>

      {/* Policy Content */}
      <section className="app-container pt-2 pb-6 md:pt-4 md:pb-8">
        {sections.map((section, index) => (
          <article
            key={section.title}
            id={`section-${index + 1}`}
            className="border-border scroll-mt-24 border-t py-8 first:border-t-0 md:py-9"
          >
            <div className="flex items-start gap-4">
              <span className="text-primary pt-0.5 text-base font-extrabold">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="min-w-0 flex-1">
                <h2 className="text-[22px] leading-snug font-semibold md:text-[26px]">
                  {section.title}
                </h2>

                <div className="mt-3.5 space-y-3">
                  {section.content.map((paragraph, i) => (
                    <p key={i} className="p15 leading-[1.75]">
                      {paragraph}
                    </p>
                  ))}

                  {section.points && (
                    <ul className="list-disc space-y-2 pl-5">
                      {section.points.map((point, i) => (
                        <li key={i} className="p15 leading-[1.75]">
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      <DonorCTA />
    </main>
  );
}
