import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact | Amlesh Info Tech",
  description: "Contact Amlesh Info Tech for websites, apps and automation. Email amlesh@amleshkumar.tech or call +91 99059 29106.",
};

export default function SectionLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
