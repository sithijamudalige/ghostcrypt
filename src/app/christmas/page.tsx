import React from "react";
import ChristmasPageClient from "./ChristmasPageClient";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Send a 3D Christmas Wish Card | NETCAD",
  description: "Create and send free interactive 3D Christmas cards with personalized holiday wishes, unwrap animations, and festive music chimes via WhatsApp and Email.",
  path: "/christmas",
});

export default function ChristmasPage() {
  return <ChristmasPageClient />;
}
