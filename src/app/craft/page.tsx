import type { Metadata } from "next";
import { Craft } from "@/projects/craft";

export const metadata: Metadata = { title: "Craft" };

export default function Page() {
  return <Craft />;
}
