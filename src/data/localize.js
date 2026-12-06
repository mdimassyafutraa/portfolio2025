import { projectsData } from './projectData';
import { workExperiences } from './workData';
import { skillsData, skillFilterTabs } from './skillData';
import { projectsEn, workEn, skillsEn, skillTabsEn, periodEn } from './en';

// Indonesian is the original data; English copies it and overrides the text fields.

export const getProjects = (lang) =>
  lang === 'en' ? projectsData.map((p) => ({ ...p, ...projectsEn[p.id] })) : projectsData;

export const getWorks = (lang) => {
  if (lang !== 'en') return workExperiences;
  return workExperiences.map((w) => {
    const en = workEn[w.id] || {};
    return {
      ...w,
      ...en,
      period: periodEn(w.period),
      careerStages: w.careerStages.map((s) => ({
        ...s,
        ...(en.careerStages?.[s.order] || {}),
        period: periodEn(s.period),
      })),
      skills: en.skills || w.skills,
      gallery: w.gallery.map((g, i) => ({ ...g, title: en.gallery?.[i] || g.title })),
    };
  });
};

export const getSkills = (lang) =>
  lang === 'en'
    ? skillsData.map((s) => {
        const en = skillsEn[s.label];
        return Array.isArray(en) ? { ...s, label: en[0], desc: en[1] } : { ...s, desc: en || s.desc };
      })
    : skillsData;

export const getSkillTabs = (lang) =>
  lang === 'en' ? skillFilterTabs.map((t) => ({ ...t, label: skillTabsEn[t.id] || t.label })) : skillFilterTabs;
