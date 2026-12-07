import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { t } from "@/lib/i18n/ui";
import { getProjects, getSections, getServices, getTestimonials } from "@/lib/data";
import { RenderSection } from "@/components/sections/render";
import type { Section } from "@/types/content";

/** Injected when CMS has no projects_grid so Our Work still shows on the homepage. */
const WORKS_SECTION: Section = {
  id: "homepage-works",
  section_type: "projects_grid",
  title: "Our Work",
  content: {
    eyebrow: { ar: "أعمالنا", en: "Our work" },
    heading: { ar: "أعمالنا", en: "Our Work" },
    body: {
      ar: "مشاريع مختارة من الإعلانات والموشن والهوية البصرية.",
      en: "Selected work across ads, motion, and visual identity.",
    },
    only_featured: false,
    limit: 12,
  },
  settings: {
    world: {
      background_type: "particles",
      intensity: 0.25,
      color_accent: "#2563EB",
      motion_preset: "flow",
      parallax: true,
    },
    layout: "default",
    background: { kind: "solid", value: "#FFFFFF" },
    visibility: { desktop: true, mobile: true },
  },
  is_enabled: true,
  display_order: 40,
};

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ui = t(locale);

  const sections = await getSections();
  const list = [...sections.data];
  if (!list.some((s) => s.section_type === "projects_grid")) {
    const afterServices = list.findIndex((s) => s.section_type === "services_grid");
    if (afterServices >= 0) list.splice(afterServices + 1, 0, WORKS_SECTION);
    else list.splice(Math.min(3, list.length), 0, WORKS_SECTION);
  }

  const types = new Set(list.map((s) => s.section_type));
  const [services, projects, testimonials] = await Promise.all([
    types.has("services_grid") ? getServices() : { data: [], error: false },
    types.has("projects_grid") ? getProjects() : { data: [], error: false },
    types.has("testimonials") ? getTestimonials() : { data: [], error: false },
  ]);

  if (sections.error) return <div className="grid min-h-[70svh] place-items-center px-5 pt-16 text-center text-muted"><p role="alert">{ui.error}</p></div>;
  if (list.length === 0) return <div className="grid min-h-[70svh] place-items-center px-5 pt-16 text-center text-muted"><p>{ui.empty}</p></div>;

  return (
    <div className="pt-16">
      {list.map((section) => (
        <RenderSection key={section.id} section={section} locale={locale} data={{ services: services.data, projects: projects.data, testimonials: testimonials.data }} />
      ))}
    </div>
  );
}
