import type { Metadata } from "next";
import { Suspense } from "react";
import { PageFallback } from "@/components/admin/page-fallback";
import { ResourcePage } from "@/components/admin/resource-page";

export const metadata: Metadata = { title: "Servicios médicos" };

export default function Page() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ResourcePage table="medical_services" />
    </Suspense>
  );
}
