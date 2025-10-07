import React from "react";

// Data parsed from the CSV file provided.
const comparisonData = [
  {
    feature: "Frontend Development",
    prettyai: "✅",
    Lovable: "✅",
    Bolt: "✅",
  },
  {
    feature: "Custom Backend Development",
    prettyai: "✅",
    Lovable: "Limited",
    Bolt: "❌",
  },
  {
    feature: "Autopilot Scaling & DevOps",
    prettyai: "✅",
    Lovable: "Limited",
    Bolt: "Manual",
  },
  {
    feature: "Automated Security Audits",
    prettyai: "✅",
    Lovable: "❌",
    Bolt: "Manual",
  },
  {
    feature: "Integrated CLI for Pros",
    prettyai: "✅",
    Lovable: "❌",
    custom: "✅",
  },
  {
    feature: "Built-in Global Payments",
    prettyai: "✅",
    Lovable: "Plugins Req.",
    Bolt: "Manual",
  },
];

// A reusable component to render the checkmark or cross icon with appropriate colors.
export const FeatureStatus = ({ text }: { text: string }) => {
  if (text === "✅") {
    return <span className="text-purple-400 text-2xl font-bold">✓</span>;
  }
  if (text === "❌") {
    return <span className="text-red-400/70 text-2xl">✗</span>;
  }
  return <span className="text-white/60 text-sm">{text}</span>;
};

// The main table component
export const ComparisonTable = () => {
  return (
    <div className="overflow-hidden w-full p-1">
      <table className="w-full min-w-max backdrop-blur-sm bg-gradient-to-b from-purple-500/10 to-transparent border border-purple-500/20">
        <thead>
          <tr>
            <th className="text-left font-medium text-white/70 p-6 w-1/3">
              Feature
            </th>
            <th className="text-center font-medium text-white relative p-6">
              <div className="absolute inset-0 bg-purple-600"></div>
              <span className="relative z-10">Prettyai.dev</span>
            </th>
            <th className="text-center font-medium text-white/70 p-6">
              Lovable
            </th>
            <th className="text-center font-medium text-white/70 p-6">
              Bolt
            </th>
          </tr>
        </thead>
        <tbody>
          {comparisonData.map((item, index) => (
            <tr
              key={index}
              className="border-t border-purple-500/10 hover:bg-purple-500/5 transition-all duration-300">
              <td className="p-6 font-medium text-white/90">{item.feature}</td>
              <td className="p-6 text-center bg-purple-500/5">
                <FeatureStatus text={item.prettyai} />
              </td>
              <td className="p-6 text-center">
                <FeatureStatus text={item.Lovable} />
              </td>
              <td className="p-6 text-center">
                <FeatureStatus text={item.Bolt || ""} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
