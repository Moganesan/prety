import Header from "../components/Header";
import Footer from "../components/Footer";

const Privacy = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-black text-white">
      <Header />
      <div className="relative z-10 mt-20">
        <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
          <h1 className="text-4xl font-bold">Privacy Policy</h1>

          <p className="text-sm text-gray-300">Last updated: September 6, 2025</p>

          <p>
            At Prettyai.dev, your privacy is important to us. This Privacy Policy explains how we collect and use your information when you use our AI-powered SaaS building platform (&quot;Service&quot;).
          </p>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">What Information We Collect</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Basic personal info like your name, email, and payment details when you create an account.</li>
              <li>Usage data about how you use our Service, like login times and features accessed.</li>
              <li>Technical info like your device type and IP address.</li>
              <li>Cookies to improve your experience.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>To provide and improve the Service.</li>
              <li>To communicate with you about your account and updates.</li>
              <li>To process payments securely through Razorpay.</li>
              <li>To analyze usage and provide support.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Sharing of Information</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>We do not sell your personal data.</li>
              <li>We share info only with trusted partners who help run the Service (e.g., payment processors).</li>
              <li>We may disclose information if required by law.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Security</h2>
            <p>We use industry-standard practices to protect your data from unauthorized access.</p>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Your Choices</h2>
            <p>You can manage cookies through your browser settings. Contact us to update or delete your personal info.</p>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Children</h2>
            <p>Our Service is not intended for anyone under 18.</p>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Changes to Privacy Policy</h2>
            <p>We may update this policy occasionally. Changes will be posted here with an updated date.</p>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-semibold">Contact Us</h2>
            <p>If you have questions about your privacy, please contact:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Email: <a href="mailto:contact@prettyai.dev" className="text-purple-400 hover:underline">contact@prettyai.dev</a></li>
              <li>Phone: +91 9677645152</li>
            </ul>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Privacy;


