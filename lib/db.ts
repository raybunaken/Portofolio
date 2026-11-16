import fs from "fs/promises";
import path from "path";
import { PortfolioDatabase, Project, Article, Profile } from "./types";
import defaultDb from "@/data/portfolio-db.json";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "portfolio-db.json");

export const initialDatabase: PortfolioDatabase = defaultDb as unknown as PortfolioDatabase;
export const initialProjects: Project[] = initialDatabase.projects;
export const initialArticles: Article[] = initialDatabase.articles;
export const initialProfile: Profile = initialDatabase.profile;

async function ensureDbExists(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.access(DB_FILE);
  } catch {
    await fs.writeFile(DB_FILE, JSON.stringify(initialDatabase, null, 2), "utf-8");
  }
}

export async function getDatabase(): Promise<PortfolioDatabase> {
  await ensureDbExists();
  try {
    const raw = await fs.readFile(DB_FILE, "utf-8");
    return JSON.parse(raw) as PortfolioDatabase;
  } catch {
    return initialDatabase;
  }
}

export async function saveDatabase(data: PortfolioDatabase): Promise<void> {
  await ensureDbExists();
  const tempFile = path.join(DATA_DIR, `db-${Date.now()}.tmp`);
  await fs.writeFile(tempFile, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tempFile, DB_FILE);
}

export async function getProjects(): Promise<Project[]> {
  const db = await getDatabase();
  return db.projects;
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const db = await getDatabase();
  return db.projects.find((p) => p.slug === slug || p.id === slug) || null;
}

export async function saveProject(project: Partial<Project> & { title: string }): Promise<Project> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  
  if (project.id) {
    const index = db.projects.findIndex((p) => p.id === project.id);
    if (index !== -1) {
      const updated: Project = {
        ...db.projects[index],
        ...project,
        updatedAt: now,
      } as Project;
      db.projects[index] = updated;
      await saveDatabase(db);
      return updated;
    }
  }

  const id = `proj-${Date.now()}`;
  const slug = project.slug || project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const newProject: Project = {
    id,
    slug,
    title: project.title,
    summary: project.summary || "",
    content: project.content || "",
    category: project.category || "Full-Stack",
    tags: project.tags || ["Next.js", "TypeScript"],
    coverImage: project.coverImage || "/uploads/projects/mortgage-dashboard-dark.png",
    gallery: project.gallery || [],
    demoUrl: project.demoUrl || "",
    githubUrl: project.githubUrl || "",
    featured: project.featured ?? true,
    client: project.client || "",
    year: project.year || new Date().getFullYear().toString(),
    stats: project.stats || [],
    createdAt: now,
    updatedAt: now,
  };

  db.projects.unshift(newProject);
  await saveDatabase(db);
  return newProject;
}

export async function deleteProject(id: string): Promise<boolean> {
  const db = await getDatabase();
  const initialLength = db.projects.length;
  db.projects = db.projects.filter((p) => p.id !== id);
  if (db.projects.length !== initialLength) {
    await saveDatabase(db);
    return true;
  }
  return false;
}

export async function getArticles(): Promise<Article[]> {
  const db = await getDatabase();
  return db.articles;
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const db = await getDatabase();
  return db.articles.find((a) => a.slug === slug || a.id === slug) || null;
}

export async function saveArticle(article: Partial<Article> & { title: string }): Promise<Article> {
  const db = await getDatabase();
  const now = new Date().toISOString();

  if (article.id) {
    const index = db.articles.findIndex((a) => a.id === article.id);
    if (index !== -1) {
      const updated: Article = {
        ...db.articles[index],
        ...article,
        updatedAt: now,
      } as Article;
      db.articles[index] = updated;
      await saveDatabase(db);
      return updated;
    }
  }

  const id = `art-${Date.now()}`;
  const slug = article.slug || article.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const newArticle: Article = {
    id,
    slug,
    title: article.title,
    excerpt: article.excerpt || "",
    content: article.content || "",
    coverImage: article.coverImage || "/uploads/projects/skillsy-banner.png",
    gallery: article.gallery || [],
    tags: article.tags || ["Tech", "Engineering"],
    category: article.category || "Engineering",
    readTime: article.readTime || "4 min read",
    published: article.published ?? true,
    claps: article.claps || 0,
    createdAt: now,
    updatedAt: now,
  };

  db.articles.unshift(newArticle);
  await saveDatabase(db);
  return newArticle;
}

export async function deleteArticle(id: string): Promise<boolean> {
  const db = await getDatabase();
  const initialLength = db.articles.length;
  db.articles = db.articles.filter((a) => a.id !== id);
  if (db.articles.length !== initialLength) {
    await saveDatabase(db);
    return true;
  }
  return false;
}

export async function incrementArticleClap(id: string): Promise<number> {
  const db = await getDatabase();
  const article = db.articles.find((a) => a.id === id || a.slug === id);
  if (article) {
    article.claps = (article.claps || 0) + 1;
    await saveDatabase(db);
    return article.claps;
  }
  return 0;
}

export async function getProfile(): Promise<Profile> {
  const db = await getDatabase();
  return db.profile;
}

export async function updateProfile(updates: Partial<Profile>): Promise<Profile> {
  const db = await getDatabase();
  db.profile = {
    ...db.profile,
    ...updates,
  };
  await saveDatabase(db);
  return db.profile;
}
