import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolio | Amlesh Info Tech",
  description: "Selected projects by Amlesh Info Tech across web, mobile, Web3, security and interactive experiences.",
};

export default function SectionLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
