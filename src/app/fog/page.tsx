import type { Metadata } from "next";
import { Fog } from "@/projects/fog";

export const metadata: Metadata = { title: "Fog" };

export default function Page() {
  return <Fog />;
}
