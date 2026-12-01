import { Header } from "../../../components/Header";
import { Footer } from "../../../components/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | YourCoffee",
  description:
    "How YourCoffee collects, uses, and protects your information when you order.",
};

const sections = [
  {
    title: "1. Information we collect",
    body: [
      "When you place an order, we collect your name so we can prepare your order and call you when it is ready.",
      "You may also give us an optional note (for example, less sugar). If you pay by GCash, we also collect a screenshot of your payment so we can confirm it.",
    ],
  },
  {
    title: "2. How we use your information",
    body: [
      "We use your information only to prepare and confirm your order, to contact you about it, and to verify your payment.",
      "We do not sell your information, and we do not use it for advertising.",
    ],
  },
  {
    title: "3. Cart data on your device",
    body: [
      "To keep your cart when you refresh the page, the website saves your cart in your browser's local storage. This data stays on your device and is not sent to us until you confirm an order.",
      "You can clear it at any time by clearing your browser's site data.",
    ],
  },
  {
    title: "4. Sharing your information",
    body: [
      "We only share your information with people who need it to complete your order, such as our staff. We do not share it with third parties, except where required by law.",
    ],
  },
  {
    title: "5. How long we keep it",
    body: [
      "We keep order details only as long as needed to complete your order and handle any concerns about it, then we delete them.",
    ],
  },
  {
    title: "6. Your rights",
    body: [
      "You may ask us to access, correct, or delete the personal information we hold about you. We handle personal data in line with the Philippine Data Privacy Act of 2012 (Republic Act No. 10173).",
    ],
  },
  {
    title: "7. Contact us",
    body: [
      "If you have questions about this policy or your information, please reach out to us in the shop or through the contact details in the footer.",
    ],
  },
];

export default function PrivacyPolicy() {
  return (
    <>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          {/* Intro */}
          <section className="mx-auto max-w-3xl px-5 pt-10 text-center">
            <h1 className="text-4xl font-bold text-[#3b2a10]">
              Privacy Policy
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-lg text-gray-600">
              How we handle your information when you order from YourCoffee.
            </p>
          </section>

          <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 pb-10 pt-6">
            <p className="text-sm text-gray-500">
              Last updated: December 1, 2026
            </p>

            {sections.map((section) => (
              <section
                key={section.title}
                className="rounded-2xl bg-white p-6 shadow-sm"
              >
                <h2 className="mb-2 text-xl font-bold text-[#3b2a10]">
                  {section.title}
                </h2>
                <div className="flex flex-col gap-2 text-gray-700">
                  {section.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}