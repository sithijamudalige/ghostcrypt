import React from "react";
import ChristmasPageClient from "../christmas/ChristmasPageClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "A Special Holiday Surprise For You | NETCAD",
  description: "Tap to unwrap your personalized 3D holiday wish card and hear festive holiday chimes on NETCAD.",
  path: "/christmas",
  noindex: true,
});

export default function WishPage() {
  return <ChristmasPageClient />;
}
