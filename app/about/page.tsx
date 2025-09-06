import Header from "../components/Header";
import Footer from "../components/Footer";

const About = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-black text-white">
      <Header />
      <div className="relative z-10 mt-20">
        <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
          <h1 className="text-4xl font-bold">About Us</h1>

          <p>
            At Prettyai.dev, we believe that building software should be accessible to everyone — especially industry experts, freelancers, and entrepreneurs who have great ideas but lack coding skills. Our mission is to transform real-world expertise into scalable, powerful SaaS products without the usual barriers of high costs, long timelines, and technical complexity.
          </p>

          <p>
            Founded in 2025 by a team passionate about AI and innovation, Prettyai uses advanced agentic AI technology to let users create complete SaaS businesses simply by chatting with an AI assistant. From designing user interfaces to handling backend code, payments, hosting, and cloud infrastructure, our platform automates the entire software development process.
          </p>

          <p>
            We serve three main communities: domain experts with innovative ideas, freelancers and solopreneurs looking to streamline their digital offerings, and enterprise customers seeking faster and smarter software solutions.
          </p>

          <p>
            Our values center around empowerment, simplicity, and collaboration. We strive to break down technical walls so brilliant ideas can become reality faster and smarter than ever before.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default About;


