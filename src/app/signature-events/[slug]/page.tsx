import { ReunionComingSoon } from "@/components/ReunionComingSoon";
import { notFound } from "next/navigation";
import { SignatureEventPage } from "@/components/SignatureEventPage";
import {
  signatureEvents,
  type SignatureEventSlug,
} from "@/lib/signature-events";

export function generateStaticParams() {
  return Object.keys(signatureEvents).map((slug) => ({ slug }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!Object.hasOwn(signatureEvents, slug)) notFound();
  if (slug === "reunion") return <ReunionComingSoon />;
  return <SignatureEventPage key={slug} slug={slug as SignatureEventSlug} />;
}
