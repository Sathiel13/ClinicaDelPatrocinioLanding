import type { Metadata } from "next";
import { Suspense } from "react";
import { PageFallback } from "@/components/admin/page-fallback";
import { ResourcePage } from "@/components/admin/resource-page";

export const metadata: Metadata = { title: "Noticias y avisos" };

export default function Page() {
  return (
    <Suspense fallback={<PageFallback />}>
      <ResourcePage table="announcements" />
    </Suspense>
  );
}
