import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | Amlesh Info Tech",
  description: "How Amlesh Info Tech handles the information you share with us.",
};

export default function PrivacyPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-16 md:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6 text-slate-700">
        <h1 className="font-heading text-4xl font-bold text-[#0A1628]">Privacy Policy</h1>
        <p>Last updated: December 2026</p>
        <h2 className="font-heading text-2xl font-semibold text-[#0A1628]">Information we collect</h2>
        <p>
          When you contact us through the contact form, email, phone, or WhatsApp, we receive the
          details you choose to share, such as your name, email address, phone number, and project
          requirements.
        </p>
        <h2 className="font-heading text-2xl font-semibold text-[#0A1628]">How we use it</h2>
        <p>
          We use this information only to respond to your inquiry, discuss your project, and provide
          the services you ask for. We do not sell your personal information.
        </p>
        <h2 className="font-heading text-2xl font-semibold text-[#0A1628]">Sharing</h2>
        <p>
          We share information only with service providers needed to run this website and deliver
          our services (for example, our hosting and email providers), or when required by law.
        </p>
        <h2 className="font-heading text-2xl font-semibold text-[#0A1628]">Your choices</h2>
        <p>
          You can ask us to correct or delete the information you shared by writing to{" "}
          <a href="mailto:amlesh@amleshkumar.tech" className="text-[#2563EB] hover:underline">
            amlesh@amleshkumar.tech
          </a>{" "}
          or calling +91 99059 29106.
        </p>
        <p>
          <Link href="/contact" className="text-[#2563EB] hover:underline">Contact us</Link>
        </p>
      </div>
    </div>
  );
}
