import Link from "next/link";
import React from "react";

function Button({ buttonText, link = "#" }: { buttonText: string; link?: string }) {
  return (
    <div className="bg-white px-5 py-3 border rounded-full text-black font-semibold shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300">
      <Link href={link}>{buttonText}</Link>
    </div>
  );
}

export default Button;
