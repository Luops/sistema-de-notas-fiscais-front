"use client";

import dynamic from "next/dynamic";

// Reuse the [id] page with id="novo" which handles both create and edit
const ProdutoFormPage = dynamic(() => import("../[id]/page"), { ssr: false });

export default function NovoProdutoPage() {
  return <ProdutoFormPage />;
}
