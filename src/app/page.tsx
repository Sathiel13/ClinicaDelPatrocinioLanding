import { AnnouncementsSection } from "@/components/site/announcements-section";
import { Hero } from "@/components/site/hero";
import { MedicationsSection } from "@/components/site/medications-section";
import { PromotionsSection } from "@/components/site/promotions-section";
import { ServicesSection } from "@/components/site/services-section";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import {
  getAnnouncements,
  getMedicalServices,
  getMedications,
  getPromotions,
} from "@/lib/queries";

export default async function HomePage() {
  const [promotions, medications, services, announcements] = await Promise.all([
    getPromotions(),
    getMedications(),
    getMedicalServices(),
    getAnnouncements(),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <PromotionsSection promotions={promotions.items} />
        <MedicationsSection medications={medications.items} />
        <ServicesSection services={services.items} />
        <AnnouncementsSection announcements={announcements.items} />
      </main>
      <SiteFooter />
    </>
  );
}
