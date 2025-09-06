import Header from "../components/Header";
import Footer from "../components/Footer";

const RefundPolicy = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-black text-white">
      <Header />
      <div className="relative z-10 mt-20">
        <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
          <h1 className="text-4xl font-bold">Refund Policy</h1>

          <p className="text-sm text-gray-300">Effective Date: September 6, 2025</p>

          <p>
            All sales of Prettyai subscriptions and services are final. Due to the nature of our digital services, we do not offer refunds or exchanges.
          </p>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Subscription Cancellation</h2>
            <p>
              You may cancel your subscription at any time to avoid future charges. However, no refunds will be provided for the current billing period, and your access will remain until the end of that period.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Refund Eligibility</h2>
            <p>
              Refunds will only be considered in cases where the Service is demonstrably faulty or materially not as described. Any refund request must be submitted within 7 days of subscription activation with supporting evidence.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Payments</h2>
            <p>
              All payments are securely processed through Razorpay. Any payment disputes should be handled through Razorpay’s policies.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-semibold">Contact</h2>
            <p>
              If you have questions about refunds, please contact us at{' '}
              <a href="mailto:contact@prettyai.dev" className="text-purple-400 hover:underline">contact@prettyai.dev</a>.
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default RefundPolicy;


