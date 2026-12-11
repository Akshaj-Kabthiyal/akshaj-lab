import type { Metadata } from "next";
import { Serious } from "@/projects/serious";

export const metadata: Metadata = { title: "Serious" };

export default function Page() {
  return <Serious />;
}
