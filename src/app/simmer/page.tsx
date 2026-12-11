import type { Metadata } from "next";
import { Simmer } from "@/projects/simmer";

export const metadata: Metadata = { title: "Simmer" };

export default function Page() {
  return <Simmer />;
}
