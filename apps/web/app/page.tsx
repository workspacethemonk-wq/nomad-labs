import Hero from "@/components/Hero";
import Partners from "@/components/Partners";
import Features from "@/components/Features";
import BookingProcess from "@/components/BookingProcess";
import Pricing from "@/components/Pricing";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Partners />
        <Features />
        <BookingProcess />
        <Pricing />
        <Testimonials />
      </main>
      <Footer />
    </>
  );
}
