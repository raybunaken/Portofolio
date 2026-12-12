"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Briefcase, ArrowUpRight } from "lucide-react";
import { Project } from "@/lib/types";

interface RoleItem {
  id: string;
  company: string;
  tabLabel: string;
  roleTitle: string;
  period: string;
  badge: string;
  whoIAm: string;
  roleSummary: string;
  responsibilities: string[];
  accomplishments: { metric: string; label: string; detail: string }[];
  projectIds: string[];
}

const ROLES: RoleItem[] = [
  {
    id: "role-99group",
    company: "99 Group (Rumah123.com)",
    tabLabel: "99 Group",
    roleTitle: "Sales Operations Analyst",
    period: "May 2026 - Present",
    badge: "KPR & Bank and Media",
    whoIAm:
      "Data analyst first, working as a Sales Operations Analyst in the KPR and Bank and Media division at 99 Group (Rumah123.com). I built the division's data platform from zero, ingestion, warehouse, dashboards, and automation, and I run the mortgage operation on it every day with the KPR manager and the telesales team. I work AI-augmented by design: I own the problem definition, data logic, and validation, and use agentic coding tools to implement at a pace that lets one analyst cover data engineering, BI, and applied AI for the division.",
    roleSummary:
      "I own the Mortgage Intelligence Hub end to end, the pipeline and warehouse underneath it, the weekly paid ads lead-quality review, and the tools around it, from the multi-bank partner portal and property valuation model to KPR calculators and WhatsApp outreach.",
    responsibilities: [
      "Built the executive Mortgage KPI dashboard for management: pipeline visibility, lead sources, and conversion gaps.",
      "Automated multi-source reporting with Python, SQL, and Google Apps Script.",
      "Built the multi-bank mortgage partner portal connecting national partner banks directly to the Rumah123 KPR system.",
      "Built a LightGBM property AVM trained on 2M+ listings cleaned with multi-tier cleaning, error rate below 19%.",
      "Built custom KPR calculators and an automated WhatsApp outreach tool to prevent lead drop-off.",
      "Worked with AI Engineers to evaluate AI Voice Call, Chatbot, and internal CRM enhancements.",
      "Ran FY2027 full-year target forecasting: decomposed the target into required lead volume per source and built scenarios that finance and management refined into the final plan.",
      "Built a leads aging model that accounts for different time-to-akad by source, so pipeline forecasts reflect when each source actually converts. It held up against actual conversions.",
      "Embedded agentic AI tools into the team's workflow, raising what a small team can ship without adding headcount.",
    ],
    accomplishments: [
      {
        metric: "50%",
        label: "Workflow Faster",
        detail: "Multi-source reporting automated with Python, SQL, and Google Apps Script.",
      },
      {
        metric: "~80%",
        label: "Data Errors Down",
        detail: "Data errors down up to 80% through automated reporting and validation.",
      },
      {
        metric: "+25%",
        label: "Campaign Leads",
        detail: "Custom KPR calculator, plus 25% campaign leads.",
      },
      {
        metric: "+30%",
        label: "Lead Actionability",
        detail: "AI Voice Call, Chatbot, and CRM enhancements evaluated with AI Engineers.",
      },
      {
        metric: "IDR 30M",
        label: "Paid Ads Budget Saved",
        detail: "Per semester, by reallocating paid lead spend based on source-level forecast and lead quality.",
      },
      {
        metric: "25%",
        label: "Operational SLA Faster",
        detail: "Telesales follow-up SLA monitored daily in the Mortgage Intelligence Hub.",
      },
    ],
    projectIds: ["proj-mortgage-hub", "proj-avm-portal"],
  },
  {
    id: "role-skillsy",
    company: "Skillsy (skillsy.my.id)",
    tabLabel: "Skillsy",
    roleTitle: "Builder, Personal Project",
    period: "2026 - Present",
    badge: "Alibaba Cloud AI Catalyst",
    whoIAm:
      "I built Skillsy, an open-source AI career copilot browser extension, as a personal project. It is supported by the Alibaba Cloud AI Catalyst program.",
    roleSummary:
      "Skillsy reads a job posting from the active browser tab, audits skill gaps against a structured profile, and generates a tailored one-page CV, cover letter, and recruiter note, with a validator that flags anything not found in the profile.",
    responsibilities: [
      "Built a Manifest V3 browser extension that extracts job postings from LinkedIn, JobStreet, Glints, and Kalibrr tabs.",
      "Built an honesty validator that checks generated metrics and skills against the user's structured profile and flags anything unverified.",
      "Designed the local-first architecture: profile in browser storage, bring-your-own-key LLM calls, no remote database.",
    ],
    accomplishments: [],
    projectIds: ["proj-skillsy"],
  },
  {
    id: "role-sigap",
    company: "Bank Indonesia Hackathon",
    tabLabel: "BI Hackathon",
    roleTitle: "Team Member, SIGAP Platform",
    period: "2026",
    badge: "Top 480 Semifinalist",
    whoIAm:
      "Team member on the SIGAP Platform for the Bank Indonesia Hackathon 2026. SIGAP is labor market skill-gap analytics.",
    roleSummary:
      "SIGAP connects Indonesian labor market requirements with higher-education curricula and personalized upskilling pathways.",
    responsibilities: [
      "Built a labor-market skill taxonomy mapping real-time job vacancy demands against university syllabi.",
      "Implemented Python and cloud database integrations for candidate gap scoring.",
    ],
    accomplishments: [
      {
        metric: "Top 480",
        label: "Hackathon Rank",
        detail: "Bank Indonesia Hackathon 2026, SIGAP Platform semifinalist.",
      },
    ],
    projectIds: ["proj-sigap"],
  },
  {
    id: "role-ums",
    company: "Universitas Muhammadiyah Surakarta",
    tabLabel: "UMS",
    roleTitle: "English Tutor",
    period: "Aug 2024 - Aug 2025",
    badge: "Lembaga Bahasa dan Ilmu Pengetahuan Umum",
    whoIAm:
      "English Tutor at the Lembaga Bahasa dan Ilmu Pengetahuan Umum, Universitas Muhammadiyah Surakarta.",
    roleSummary:
      "I taught English at the university language institute. This was a tutoring role, not a data role.",
    responsibilities: [
      "English tutoring at the Lembaga Bahasa dan Ilmu Pengetahuan Umum, Universitas Muhammadiyah Surakarta.",
    ],
    accomplishments: [],
    projectIds: [],
  },
  {
    id: "role-maha-offset",
    company: "Percetakan Maha Offset",
    tabLabel: "Maha Offset",
    roleTitle: "Data Intern",
    period: "Jan - Feb 2025",
    badge: "Solo Raya",
    whoIAm: "Data Intern at Percetakan Maha Offset in Solo Raya.",
    roleSummary:
      "I did market research and data processing for the printing business in Solo Raya.",
    responsibilities: [
      "Conducted market research in Solo Raya.",
      "Processed data to support marketing and business decisions.",
    ],
    accomplishments: [],
    projectIds: ["proj-maha-offset"],
  },
];

interface RoleExperienceSectionProps {
  projects: Project[];
}

export default function RoleExperienceSection({
  projects,
}: RoleExperienceSectionProps) {
  const [activeId, setActiveId] = useState<string>(ROLES[0].id);
  const activeRole = ROLES.find((role) => role.id === activeId) ?? ROLES[0];
  const linkedProjects = projects.filter((project) =>
    activeRole.projectIds.includes(project.id)
  );

  return (
    <section
      id="experience"
      className="py-24 relative bg-white border-t border-zinc-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-zinc-100 border border-zinc-200/80 mb-3 text-xs font-semibold text-zinc-800">
            <Briefcase className="w-3.5 h-3.5 text-zinc-700" />
            <span>Roles, Scope &amp; Proof of Work</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-zinc-950 tracking-tight">
            Where I Operated &amp; What I Delivered
          </h2>
          <p className="text-zinc-500 text-sm sm:text-base mt-2">
            Select a role to see who I was in that seat, what I did day to
            day, what it delivered, and the portfolio work linked to it.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {ROLES.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => setActiveId(role.id)}
              className={`px-5 py-2 rounded-full whitespace-nowrap text-sm font-medium border transition-all cursor-pointer active:scale-[0.98] ${
                role.id === activeId
                  ? "bg-zinc-950 text-white border-zinc-950"
                  : "bg-white text-zinc-700 border-zinc-200/90 hover:border-zinc-300"
              }`}
            >
              {role.tabLabel}
            </button>
          ))}
        </div>

        <div className="glass-card rounded-2xl p-6 sm:p-8 border border-zinc-200/90 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-zinc-950 tracking-tight">
                {activeRole.roleTitle}
              </h3>
              <p className="text-sm text-zinc-500 font-medium mt-1">
                {activeRole.company}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="text-[11px] font-mono font-medium text-zinc-700 bg-zinc-100 px-2 py-1 rounded-md border border-zinc-200/60">
                {activeRole.period}
              </span>
              <span className="text-[11px] font-semibold text-zinc-800 bg-zinc-100 px-2 py-1 rounded-md border border-zinc-200/60">
                {activeRole.badge}
              </span>
            </div>
          </div>

          <div className="mb-8">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">
              Who I Was In This Role
            </p>
            <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
              {activeRole.whoIAm}
            </p>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed mt-3">
              {activeRole.roleSummary}
            </p>
          </div>

          <div className="mb-8">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-3">
              What I Owned &amp; Executed
            </p>
            <ul className="space-y-2.5">
              {activeRole.responsibilities.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-zinc-700 leading-relaxed"
                >
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-zinc-950 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {activeRole.accomplishments.length > 0 && (
            <div className="mb-8">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                Key Accomplishments
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeRole.accomplishments.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl p-4 bg-zinc-50 border border-zinc-200/70"
                  >
                    <div className="text-2xl font-bold text-zinc-950 tracking-tight font-mono">
                      {item.metric}
                    </div>
                    <div className="text-xs font-semibold text-zinc-900 mt-1">
                      {item.label}
                    </div>
                    <p className="text-xs text-zinc-500 leading-relaxed mt-1">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {linkedProjects.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                Linked Portfolio Work
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {linkedProjects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/project/${project.slug}`}
                    className="group glass-card rounded-2xl overflow-hidden border border-zinc-200/90 hover:border-zinc-300 transition-colors"
                  >
                    {project.coverImage && (
                      <img
                        src={project.coverImage}
                        alt={project.title}
                        className="w-full h-36 object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    )}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-bold text-zinc-950 group-hover:text-zinc-600 transition-colors leading-snug">
                          {project.title}
                        </h4>
                        <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 shrink-0 transition-colors" />
                      </div>
                      <p className="text-[11px] font-mono font-medium text-zinc-500 mt-1">
                        {project.category}
                      </p>
                      <p className="text-xs text-zinc-500 leading-relaxed mt-2 line-clamp-2">
                        {project.summary}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
