import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Amlesh Info Tech",
  description: "Amlesh Info Tech is a remote-first software partner in India building websites, apps and automation for startups and growing businesses.",
};

export default function SectionLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
