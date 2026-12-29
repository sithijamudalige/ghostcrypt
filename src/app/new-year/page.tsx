import React from "react";
import ChristmasPageClient from "../christmas/ChristmasPageClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Send a 3D New Year 2027 Wish Card | NETCAD",
  description: "Create and send free interactive 3D New Year 2027 cards with personalized wishes, video download, and celebration chimes via WhatsApp and Email.",
  path: "/christmas",
  noindex: true,
});

export default function NewYearPage() {
  return <ChristmasPageClient />;
}
