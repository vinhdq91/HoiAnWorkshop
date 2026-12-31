import { Booking } from "@/components/Booking";
import { Fridge } from "@/components/Fridge";
import { Hero } from "@/components/Hero";
import { Kinusaiga } from "@/components/Kinusaiga";
import { Marquee } from "@/components/Marquee";
import { Showcase } from "@/components/Showcase";
import { Stories } from "@/components/Stories";

/** The homepage. Sections are independent: reorder or remove lines to change the layout. */
export default function HomePage() {
  return (
    <main id="top">
      <Hero />
      <Marquee />
      <Fridge top={<Showcase />} />
      <Kinusaiga />
      <Stories />
      <Booking />
    </main>
  );
}