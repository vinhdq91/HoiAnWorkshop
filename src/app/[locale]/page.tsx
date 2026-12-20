import { Booking } from "@/components/Booking";
import { Fridge } from "@/components/Fridge";
import { Hero } from "@/components/Hero";
import { Kinusaiga } from "@/components/Kinusaiga";
import { Marquee } from "@/components/Marquee";
import { Stories } from "@/components/Stories";

/** The homepage. Sections are independent: reorder or remove lines to change the layout. */
export default function HomePage() {
  return (
    <main id="top">
      <Hero />
      <Marquee />
      <Fridge />
      <Kinusaiga />
      <Stories />
      <Booking />
    </main>
  );
}
