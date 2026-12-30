"use client";
import { ResourceDesk } from "@/modules/admin/ResourceDesk";
import { RESOURCE_CONFIGS } from "@/modules/admin/resources";
export default function AdminGalleryPage() {
  return <ResourceDesk config={RESOURCE_CONFIGS.gallery} />;
}
