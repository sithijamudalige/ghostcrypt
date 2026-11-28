"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { decodeWishCard } from "@/lib/wishCardCodec";
import ChristmasCardViewer from "@/components/ChristmasCardViewer";
import ChristmasCardCreator from "@/components/ChristmasCardCreator";

function ChristmasContent() {
  const searchParams = useSearchParams();
  const cardParam = searchParams ? searchParams.get("c") : null;
  const card = cardParam ? decodeWishCard(cardParam) : null;

  if (card) {
    return <ChristmasCardViewer card={card} />;
  }

  return <ChristmasCardCreator />;
}

export default function ChristmasPageClient() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "75vh", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent)", fontSize: "1.2rem", fontWeight: 600 }}>
          <span>🎄 Loading holiday card...</span>
        </div>
      }
    >
      <ChristmasContent />
    </Suspense>
  );
}
