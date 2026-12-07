import { CinematicVideoHero } from "@/components/video/CinematicVideoHero";
import { StoryChapters } from "@/components/sections/StoryChapters";
import { ColorStudio } from "@/components/shop/ColorStudio";
import { CategoryCards, FeaturedPieces } from "@/components/shop/ShopCards";
import { ChapterRail } from "@/components/experience/ChapterRail";
import { CollectionShowcase, DiscoverSection, HouseSection, LookbookSection } from "@/components/sections/EditorialSections";
import { QLink as Link } from "@/components/layout/QLink";

export default function Home() {
  return (
    <>
      {/* Accès direct à la boutique : personne n'est obligé de parcourir le récit. */}
      <Link
        href="/collections"
        className="sr-only-focusable label fixed right-4 top-4 z-[60] bg-gold px-4 py-3 text-noir"
      >
        Aller directement aux collections
      </Link>
      <CinematicVideoHero />
      <CategoryCards />
      <FeaturedPieces />
      <StoryChapters />
      <ChapterRail />
      <ColorStudio />
      <LookbookSection />
      <CollectionShowcase />
      <HouseSection />
      <DiscoverSection />
    </>
  );
}
