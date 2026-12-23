import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import BrandIntroduction from "@/components/BrandIntroduction";
import Solutions from "@/components/Solutions";
import FeaturedProjects from "@/components/FeaturedProjects";
import Approach from "@/components/Approach";
import Audience from "@/components/Audience";
import TechnologyPartners from "@/components/TechnologyPartners";
import ContactCTA from "@/components/ContactCTA";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import WhatsAppButton from "@/components/WhatsAppButton";
import ContactProvider from "@/components/ContactProvider";
import SiteContentProvider from "@/components/SiteContentProvider";
import { getSiteContent } from "@/lib/content";

export default async function Home() {
  const content = await getSiteContent();

  return (
    <SiteContentProvider content={content}>
      <ContactProvider>
        <a
          href="#about"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-bone focus:px-5 focus:py-3 focus:text-sm focus:text-ink"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <Navbar />
        <main>
          <Hero />
          <BrandIntroduction introduction={content.introduction} />
          <Solutions />
          <FeaturedProjects />
          <Approach />
          <Audience />
          <TechnologyPartners partners={content.partners} />
          <ContactCTA />
        </main>
        <Footer brand={content.brand} contact={content.contact} social={content.social} showDemoNote={content.projects.some((p) => p.isDemo)} />
        <WhatsAppButton />
      </ContactProvider>
    </SiteContentProvider>
  );
}
