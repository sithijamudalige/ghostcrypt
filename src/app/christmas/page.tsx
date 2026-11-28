import React from "react";
import ChristmasPageClient from "./ChristmasPageClient";

export const metadata = {
  title: "Send a Christmas Wish Card 🎄 | NETCAD",
  description: "Create and send free interactive Christmas cards with personalized holiday wishes, unwrap animations, and festive music chimes to your friends via WhatsApp and Email!",
  openGraph: {
    title: "🎄 You have received a holiday surprise!",
    description: "Tap to unwrap your special Christmas gift box and hear festive holiday chimes!",
    url: "https://netcad.company/christmas",
    siteName: "NETCAD IT & Networking Hub",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "🎄 Special Christmas Wish For You!",
    description: "Tap to unwrap your holiday surprise card with festive chimes on NETCAD!",
  },
};

export default function ChristmasPage() {
  return <ChristmasPageClient />;
}
