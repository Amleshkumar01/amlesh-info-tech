import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Services | Amlesh Info Tech",
  description: "Web and mobile app development, security hardening, cloud deployment, Web3, AI/ML and maintenance services for startups and SMBs in India.",
};

export default function SectionLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
