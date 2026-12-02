import type { Metadata } from "next";
import { StudioScene } from "./StudioScene";

// Page technique : sert à produire les rendus statiques (fallback sans WebGL, vignettes).
export const metadata: Metadata = { title: "Studio", robots: { index: false, follow: false } };

export default function StudioPage() {
  return <StudioScene />;
}
