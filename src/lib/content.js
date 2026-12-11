import { supabase } from './supabase';

const bySort = (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0);

/** All public content for the home page, in one round of parallel queries. */
export async function getContent() {
  const [sections, socials, projects, skills, experiences] = await Promise.all([
    supabase.from('sections').select('key, data'),
    supabase.from('socials').select('*').order('sort_order'),
    supabase.from('projects').select('*').order('sort_order'),
    supabase.from('skills').select('*').order('sort_order'),
    supabase.from('experiences').select('*, stages:experience_stages(*), photos:experience_photos(*)').order('sort_order'),
  ]);

  const failed = [sections, socials, projects, skills, experiences].find((r) => r.error);
  if (failed) throw new Error(`Gagal memuat konten: ${failed.error.message}`);

  const section = Object.fromEntries(sections.data.map((s) => [s.key, s.data]));
  return {
    hero: section.hero || {},
    about: section.about || {},
    contact: section.contact || {},
    socials: socials.data,
    projects: projects.data,
    skills: skills.data,
    experiences: experiences.data.map((e) => ({
      ...e,
      stages: [...e.stages].sort(bySort),
      photos: [...e.photos].sort(bySort),
    })),
  };
}
