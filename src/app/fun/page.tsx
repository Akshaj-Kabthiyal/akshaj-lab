import type { Metadata } from "next";
import { Fun } from "@/projects/fun";

export const metadata: Metadata = { title: "Fun" };

export default function Page() {
  return <Fun />;
}
