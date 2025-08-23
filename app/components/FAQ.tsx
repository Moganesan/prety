"use client";
import { useState } from "react";

const FAQData = [
  {
    question: "Can AI really build a professional SaaS?",
    answer:
      "Our platform is a comprehensive solution designed to help businesses streamline their operations and boost productivity.",
  },
  {
    question: "Is my code portable?",
    answer:
      "We offer flexible pricing plans starting from our Basic tier. All plans come with a 14-day free trial, no credit card required.",
  },
  {
    question: "What if I want custom features?",
    answer:
      "Yes, you can cancel your subscription at any time. We offer a hassle-free cancellation process with no hidden fees.",
  },
  {
    question: "What happens if Prettyai shuts down?",
    answer:
      "We provide 24/7 customer support through email and live chat. Enterprise plans include dedicated support managers.",
  },
  {
    question: "How does billing & credits work?",
    answer:
      "Yes, we offer a 14-day free trial on all our plans, allowing you to explore all features before making a decision.",
  },
];

const FAQ = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className=" mx-auto py-[76px] px-[50px] text-center">
          <h3 className="mb-4 text-white text-[56px] font-medium">
            Frequently Asked Questions
          </h3>
          <p className="hidden md:block text-white md:text-[16px] font-normal">
            Everything you need to know about our product and services
          </p>

          <p className=" block md:hidden max-w-[500px] text-gray-300 font-normal text-lg">
            Everything you need to know about our product and services
          </p>
        </div>
        <div className="max-w-3xl mx-auto">
          {FAQData.map((faq, index) => (
            <div key={index} className="mb-4">
              <button
                className="flex justify-between items-center w-full py-4 text-left focus:outline-none"
                onClick={() => toggleAccordion(index)}
              >
                <span className="text-lg font-medium">{faq.question}</span>
                <span className="ml-6">
                  <svg
                    className={`w-6 h-6 transform ${
                      activeIndex === index ? "rotate-180" : ""
                    } transition-transform duration-200`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="white"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </span>
              </button>
              <div
                className={`${
                  activeIndex === index ? "max-h-40" : "max-h-0"
                } overflow-hidden transition-all duration-300 ease-in-out`}
              >
                <p className="pb-4 text-gray-400">{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
