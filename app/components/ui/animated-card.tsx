"use client";
import React, { useState } from "react";

// --- SVG Icons ---
// Using inline SVGs to keep the component self-contained.

const PlayIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="mr-2 h-5 w-5">
    <polygon points="5 3 19 12 5 21 5 3"></polygon>
  </svg>
);

const ArrowLeftIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"></line>
    <polyline points="12 19 5 12 12 5"></polyline>
  </svg>
);

const ArrowRightIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </svg>
);

// --- Internal Testimonial Card Component ---
// This component renders a single testimonial item.
const SingleTestimonialCard = ({ quote, name, src }: { quote: string; name: string; src: string }) => (
  <div className="flex-shrink-0 w-full lg:w-[calc(50%-1rem)]">
    <div className="bg-[#1a1a1a] rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-lg h-full">
      <div className="relative w-full md:w-1/2">
        <img
          src={src}
          alt={name}
          className="object-cover w-full h-64 md:h-full"
        />
      </div>
      <div className="w-full md:w-1/2 p-8 flex flex-col justify-between">
        <div>
          <div className="flex items-center text-gray-400 mb-6">
            <span className="font-semibold text-gray-200 text-lg">{name}</span>
          </div>
          <p className="text-gray-300 text-lg mb-6 font-light leading-relaxed">
            {quote}
          </p>
        </div>
        <div className="mt-auto">
          <a
            href="#"
            className="text-gray-300 hover:text-white transition-colors duration-200 group inline-flex items-center">
            Read case study
            <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">
              &rarr;
            </span>
          </a>
        </div>
      </div>
    </div>
  </div>
);

// --- Main Carousel Component ---
// This component now accepts a 'testimonials' prop.
export function TestimonialCard({ testimonials = [] }: { testimonials: Array<{ quote: string; name: string; src: string }> }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Return null or a placeholder if there are no testimonials to display
  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  const goToPrevious = () => {
    const isFirstSlide = currentIndex === 0;
    const newIndex = isFirstSlide ? testimonials.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
  };

  const goToNext = () => {
    const isLastSlide = currentIndex === testimonials.length - 1;
    const newIndex = isLastSlide ? 0 : currentIndex + 1;
    setCurrentIndex(newIndex);
  };

  return (
    <div className=" font-sans text-white p-8 w-full flex flex-col items-center justify-center">
      <div className="w-full max-w-7xl mx-auto">
        <div className="overflow-hidden relative">
          <div
            className="flex transition-transform duration-500 ease-in-out gap-8"
            style={{
              transform: `translateX(-${
                currentIndex *
                ((100 / testimonials.length) * (testimonials.length / 2) +
                  (8 / testimonials.length) * (testimonials.length / 2))
              }%)`,
            }}>
            {/* We map over a doubled array to create a seamless looping illusion */}
            {[...testimonials, ...testimonials].map((testimonial, index) => (
              <SingleTestimonialCard key={index} {...testimonial} />
            ))}
          </div>
        </div>
        <div className="flex items-center mt-8">
          <button
            onClick={goToPrevious}
            className="bg-[#2a2a2a] text-gray-400 hover:text-white p-3 rounded-full transition-colors duration-200 mr-4 disabled:opacity-50">
            <ArrowLeftIcon />
          </button>
          <button
            onClick={goToNext}
            className="bg-[#2a2a2a] text-gray-400 hover:text-white p-3 rounded-full transition-colors duration-200">
            <ArrowRightIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

// Note: The default export has been removed to align with the example usage.
// You can now import this component using: import { TestimonialCard } from './TestimonialCarousel';
