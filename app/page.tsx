import React from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import RoleExperienceSection from "@/components/RoleExperienceSection";
import ProjectsSection from "@/components/ProjectsSection";
import ArticlesSection from "@/components/ArticlesSection";
import TechStackSection from "@/components/TechStackSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { getProfile, getProjects, getArticles } from "@/lib/db";


const SKILL_GROUPS: { label: string; skills: string[] }[] = [
  {
    label: "Data Analytics & BI",
    skills: ["SQL", "Python (Pandas, NumPy)", "Google Sheets & Excel", "Apps Script", "Looker Studio"],
  },
  {
    label: "Applied AI & Automation",
    skills: ["Claude Code", "Cursor", "n8n", "LLM Evaluation", "Prompt Engineering", "MCP", "Indo-RoBERTa", "Playwright"],
  },
  {
    label: "Cloud & Databases",
    skills: ["Alibaba Cloud", "GCP", "Neon Postgres", "Supabase", "Firebase", "Git / GitHub"],
  },
];

function SkillsStrip() {
  return (
    <section className="border-t border-zinc-200/80 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SKILL_GROUPS.map((group) => (
            <div key={group.label}>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 mb-2.5">
                {group.label}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {group.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-md bg-zinc-100 border border-zinc-200/80 text-xs font-medium text-zinc-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const [profile, projects, articles] = await Promise.all([
    getProfile(),
    getProjects(),
    getArticles(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#fbfbfd]">
      <Navbar />
      <main className="flex-1">
        <Hero profile={profile} projects={projects} />
        <SkillsStrip />
        <RoleExperienceSection projects={projects} />
        <ProjectsSection projects={projects} />
        <ArticlesSection articles={articles} />
        <TechStackSection profile={profile} />
        <ContactSection profile={profile} />
      </main>
      <Footer />
    </div>
  );
}
