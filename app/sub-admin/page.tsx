import type { Metadata } from "next";
import { SubAdmin } from "@/components/sub-admin";

export const metadata: Metadata = {
  title: "订阅后台",
  robots: { index: false, follow: false },
};

export default function SubAdminPage() {
  return <SubAdmin />;
}
