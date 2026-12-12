import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | Amlesh Info Tech",
  description: "Terms that apply when you use the Amlesh Info Tech website and services.",
};

export default function TermsPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-16 md:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6 text-slate-700">
        <h1 className="font-heading text-4xl font-bold text-[#0A1628]">Terms of Service</h1>
        <p>Last updated: December 2026</p>
        <h2 className="font-heading text-2xl font-semibold text-[#0A1628]">Our services</h2>
        <p>
          Amlesh Info Tech provides website, app, automation, and related technology services.
          The scope, price, timeline, and deliverables for any project are agreed in writing before
          work begins.
        </p>
        <h2 className="font-heading text-2xl font-semibold text-[#0A1628]">Website content</h2>
        <p>
          Content on this website is for general information about our services. It does not create
          a contract by itself. We try to keep it accurate and up to date, but we do not guarantee
          that every detail is complete or current.
        </p>
        <h2 className="font-heading text-2xl font-semibold text-[#0A1628]">Your responsibilities</h2>
        <p>
          When you send us an inquiry, please provide accurate contact details and project
          information so we can respond properly.
        </p>
        <h2 className="font-heading text-2xl font-semibold text-[#0A1628]">Contact</h2>
        <p>
          Questions about these terms:{" "}
          <a href="mailto:amlesh@amleshkumar.tech" className="text-[#2563EB] hover:underline">
            amlesh@amleshkumar.tech
          </a>{" "}
          or +91 99059 29106. See also our{" "}
          <Link href="/privacy" className="text-[#2563EB] hover:underline">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}
