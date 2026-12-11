import type { Metadata } from "next";
import { Work } from "@/projects/work";

export const metadata: Metadata = { title: "Work" };

export default function Page() {
  return <Work />;
}
