import Header from "../components/Header";
import Footer from "../components/Footer";
import Link from "next/link";

const Terms = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-black text-white">
      <Header />
      <div className="relative z-10 mt-20">
        <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
          <h1 className="text-4xl font-bold">Terms of Use</h1>

          <p className="text-sm text-gray-300">Last updated: September 6, 2025</p>

          <p className="font-semibold">PLEASE READ THESE TERMS OF USE CAREFULLY.</p>

          <p>Welcome to Prettyai.dev.</p>

          <p>
            By accessing or using the Prettyai.dev platform and services (collectively, “Prettyai Services” or “Service”), you (“User”) agree to be bound by these Terms of Use (“Terms”). These Terms describe the conditions under which Prettyai (“we,” “us,” or “our”) provides access to our AI-powered SaaS building platform.
          </p>

          <p>
            Your use of the Site and Services constitutes your acceptance of these Terms, including any updates or modifications we may make from time to time. Continued usage after changes indicates acceptance of those changes.
          </p>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">1. Description of Service</h2>
            <p>
              Prettyai.dev is an agentic AI-powered coding platform that enables users—particularly non-technical industry experts, freelancers, and enterprise customers—to build full-stack SaaS products through AI-driven automation. The Service includes features such as:
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>AI-driven AI chatbot interface for app building</li>
              <li>Automated frontend and backend generation</li>
              <li>Integrated payments and hosting</li>
              <li>Automatic DevOps and cloud infrastructure management</li>
              <li>Specialized AI agents for designing, coding, bug fixing, and customer support</li>
              <li>Real-time application monitoring and user behavior analytics</li>
            </ul>
            <p>
              Access requires registration and a paid subscription plan described on our Pricing page{' '}
              <Link href="/#pricing" className="text-purple-400 hover:underline">view pricing</Link>.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">2. Eligibility and Lawful Use</h2>
            <p>By using Prettyai.dev, you confirm that:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>You are at least 18 years old.</li>
              <li>You will use the platform only for lawful purposes consistent with these Terms.</li>
              <li>You understand and comply with applicable laws relevant to software creation, deployment, and data privacy.</li>
            </ul>
            <p>You agree not to use Prettyai Services to create unlawful, harmful, or infringing software.</p>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">3. Account Registration &amp; Usage</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>You must provide accurate, complete information when creating an account.</li>
              <li>Maintain the confidentiality of your account credentials.</li>
              <li>You are responsible for all activity under your account. Notify us promptly if unauthorized access is suspected.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">4. Subscription &amp; Payment</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Prettyai offers subscription plans with monthly billing.</li>
              <li>All payments must be made through authorized payment processors, currently Razorpay.</li>
              <li>Subscription details, features, and fees are provided on the Pricing page.</li>
              <li>We reserve the right to update pricing and subscription terms with prior notice.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">5. No Refund Policy</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>All payments are final and non-refundable due to the digital nature of the Service.</li>
              <li>Refunds may be granted only if the Service is demonstrably faulty and subject to our discretion.</li>
              <li>Subscriptions may be canceled anytime; cancellation prevents future charges but does not refund paid periods.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">6. Data Privacy &amp; Security</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Usage of Prettyai.dev is governed by our Privacy Policy, which describes how your information is collected, used, and protected.</li>
              <li>You are responsible for compliance with data protection laws concerning any data processed through Prettyai Services.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">7. Intellectual Property</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Prettyai and its licensors retain ownership of all intellectual property in the platform and Service, including software, AI models, and related content.</li>
              <li>You retain ownership of your generated code and projects, subject to the rights granted to us to operate and improve the Service.</li>
              <li>You can export and manage your code via GitHub integration at any time.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">8. Prohibited Conduct</h2>
            <p>You agree not to:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Engage in unlawful, fraudulent, or abusive activities using Prettyai Services.</li>
              <li>Reverse engineer, decompile, or disassemble the platform or AI models.</li>
              <li>Distribute or resell the Service without permission.</li>
              <li>Attempt to breach any security or disrupt Service operation.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">9. Disclaimer &amp; Limitation of Liability</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Prettyai Services are provided “as is” without warranties of any kind.</li>
              <li>We disclaim liability for damages arising from use or inability to use the Service.</li>
              <li>Prettyai is not responsible for user-generated content or external dependencies.</li>
              <li>Our maximum aggregate liability, to the extent permitted by law, shall not exceed the subscription fees paid in the last 12 months.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">10. Indemnification</h2>
            <p>
              You agree to indemnify and hold harmless Prettyai, its affiliates, officers, and agents from any claims, damages, liabilities, or expenses resulting from your violation of these Terms or misuse of the Service.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">11. Termination</h2>
            <p>
              We may suspend or terminate your access for breach of these Terms or misuse of the platform. Termination does not limit other legal remedies.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">12. Governing Law &amp; Dispute Resolution</h2>
            <p>
              These Terms shall be governed by the laws of India. Any disputes arising from or related to these Terms will be resolved in Indian courts.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-semibold">13. Contact Information</h2>
            <p>
              For questions or concerns about these Terms, please contact us:
            </p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Email: <a href="mailto:contact@prettyai.dev" className="text-purple-400 hover:underline">contact@prettyai.dev</a></li>
              <li>Phone: +91 9677645152</li>
            </ul>
          </div>

          <p>
            By using Prettyai.dev, you acknowledge that you have read, understood, and agreed to these Terms of Use.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Terms;
