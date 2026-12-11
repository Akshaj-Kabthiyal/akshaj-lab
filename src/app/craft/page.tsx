import type { Metadata } from "next";
import { Craft } from "@/projects/craft";

export const metadata: Metadata = { title: "Simmer" };

export default function Page() {
  return <Craft />;
}
