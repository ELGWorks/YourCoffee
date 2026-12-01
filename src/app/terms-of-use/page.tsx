import { Header } from "../../../components/Header";
import { Footer } from "../../../components/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use | YourCoffee",
  description:
    "The terms that apply when you use the YourCoffee website to place an order.",
};

const sections = [
  {
    title: "1. Acceptance of these terms",
    body: [
      "By using the YourCoffee website and placing an order, you agree to these terms. If you do not agree, please do not use the website.",
    ],
  },
  {
    title: "2. Placing an order",
    body: [
      "Orders are placed through this website for pickup in the shop. An order is only confirmed once you submit it with your name.",
      "Please check your items, sizes, and quantities before you confirm. We prepare orders as they appear when you submit them.",
    ],
  },
  {
    title: "3. Prices and availability",
    body: [
      "Prices are shown in Philippine pesos (₱). We may change prices or menu items at any time. Items may sometimes be unavailable, and we may contact you to suggest a replacement or cancel that item.",
    ],
  },
  {
    title: "4. Payment",
    body: [
      "You can pay by GCash or by cash. If you pay by GCash, upload a screenshot of your payment on the checkout page, and we may hold your order until we have confirmed it. If you pay by cash, payment is made in the shop when you pick up your order.",
    ],
  },
  {
    title: "5. Changes and cancellations",
    body: [
      "Because drinks and food are made fresh, orders generally cannot be changed or cancelled once preparation has started. If something is wrong with your order, please tell us in the shop and we will do our best to make it right.",
    ],
  },
  {
    title: "6. Your responsibilities",
    body: [
      "Please give a name we can call out when your order is ready, and keep your order number until you pick it up. Do not misuse the website, attempt to disrupt it, or submit false payment screenshots.",
    ],
  },
  {
    title: "7. Allergies and dietary needs",
    body: [
      "Our food and drinks are prepared in a shared kitchen and may contain or come into contact with common allergens. If you have an allergy, please tell us before you order.",
    ],
  },
  {
    title: "8. Limitation of liability",
    body: [
      "We do our best to keep the website accurate and available, but we do not guarantee it will always be error free or uninterrupted. To the extent allowed by law, we are not liable for losses caused by using the website.",
    ],
  },
  {
    title: "9. Changes to these terms",
    body: [
      "We may update these terms from time to time. The date at the top of this page shows when they were last changed. Continuing to use the website means you accept the updated terms.",
    ],
  },
  {
    title: "10. Contact us",
    body: [
      "If you have questions about these terms, please reach out to us in the shop or through the contact details in the footer.",
    ],
  },
];

export default function TermsOfUse() {
  return (
    <>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          {/* Intro */}
          <section className="mx-auto max-w-3xl px-5 pt-10 text-center">
            <h1 className="text-4xl font-bold text-[#3b2a10]">Terms of Use</h1>
            <p className="mx-auto mt-3 max-w-xl text-lg text-gray-600">
              The simple rules for using the YourCoffee website and placing an
              order.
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