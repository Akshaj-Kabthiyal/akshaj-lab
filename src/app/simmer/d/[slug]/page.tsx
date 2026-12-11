import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SharedDish } from "@/projects/simmer/SharedDish";
import { getSharedDish } from "@/projects/simmer/server/sharedDish";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const dish = await getSharedDish((await params).slug);
  if (!dish) return { title: "Simmer" };
  return {
    title: dish.name,
    description: dish.flavor,
    openGraph: { title: `${dish.name} · Simmer`, description: dish.flavor },
    twitter: { card: "summary_large_image" },
  };
}

async function Dish({ params }: Props) {
  const dish = await getSharedDish((await params).slug);
  if (!dish) notFound();
  return <SharedDish dish={dish} />;
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Dish params={params} />
    </Suspense>
  );
}
