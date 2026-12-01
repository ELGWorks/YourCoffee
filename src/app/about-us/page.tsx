import { Header } from "../../../components/Header";
import { Footer } from "../../../components/Footer";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | YourCoffee",
  description:
    "Get to know more about YourCoffee. Learn its history and why it serves coffee.",
};

const values = [
  {
    title: "Quality first",
    text: "We choose our beans carefully and brew every cup fresh, so it tastes the way it should.",
  },
  {
    title: "Made with care",
    text: "From the pastries to the drinks, everything is prepared with attention, not rushed.",
  },
  {
    title: "A place for everyone",
    text: "Whether you're studying, catching up, or grabbing a quick cup, there's a seat for you.",
  },
];

export default function AboutUs() {
  return (
    <>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          {/* Intro */}
          <section className="mx-auto max-w-3xl px-5 pt-10 text-center">
            <h1 className="text-4xl font-bold text-[#3b2a10]">
              About YourCoffee
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-lg text-gray-600">
              A small coffee shop with one goal: a good cup, served with a
              smile.
            </p>
          </section>

          <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 pb-10 pt-8">
            {/* Story */}
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-2 text-2xl font-bold text-[#3b2a10]">
                Our story
              </h2>
              <p className="text-gray-700">
                YourCoffee started as a simple idea: make great coffee easy to
                enjoy. We began with a few favorite drinks and freshly baked
                treats, and we have been growing with our community ever since.
              </p>
            </section>

            {/* Why coffee */}
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="mb-2 text-2xl font-bold text-[#3b2a10]">
                Why we serve coffee
              </h2>
              <p className="text-gray-700">
                Coffee brings people together. It starts conversations, fuels
                busy mornings, and makes slow afternoons better. We wanted to
                create a space where that happens every day.
              </p>
            </section>

            {/* Values */}
            <section>
              <h2 className="mb-4 text-2xl font-bold text-[#3b2a10]">
                What we care about
              </h2>
              <div className="grid gap-4 sm:grid-cols-3">
                {values.map((value) => (
                  <div
                    key={value.title}
                    className="rounded-2xl bg-white p-5 shadow-sm"
                  >
                    <h3 className="mb-1 font-bold text-[#724816]">
                      {value.title}
                    </h3>
                    <p className="text-sm text-gray-700">{value.text}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Call to action */}
            <div className="text-center">
              <Link
                href="/menu"
                className="inline-block rounded-xl bg-[#724816] px-8 py-4 text-xl font-bold text-white transition-colors duration-300 hover:bg-[#A8783E]"
              >
                See our menu
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}