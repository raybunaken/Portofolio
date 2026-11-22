import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import fs from "fs/promises";
import fsSync from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORTO_ROOT = process.env.PORTO_ROOT || path.resolve(__dirname, "..");
const DB_FILE = path.join(PORTO_ROOT, "data", "portfolio-db.json");
const UPLOADS_DIR = path.join(PORTO_ROOT, "public", "uploads");

// Helper to slugify titles
function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

// Read database
async function readDatabase() {
  const content = await fs.readFile(DB_FILE, "utf-8");
  return JSON.parse(content);
}

// Write database atomically
async function writeDatabase(data) {
  const tmpFile = `${DB_FILE}.${Date.now()}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tmpFile, DB_FILE);
}

// Git and Vercel Deployment Helper
function runDeploy(commitMessage) {
  const results = [];
  const safeMessage = commitMessage || "chore(cms): update portfolio content via mcp";
  try {
    execSync("git add data/portfolio-db.json public/uploads", {
      cwd: PORTO_ROOT,
      stdio: "pipe",
    });
    results.push("Staged database and uploads.");
  } catch (err) {
    results.push(`Git stage note: ${err.message}`);
  }

  try {
    execSync(`git commit -m "${safeMessage.replace(/"/g, '\\"')}"`, {
      cwd: PORTO_ROOT,
      stdio: "pipe",
    });
    results.push(`Committed: "${safeMessage}"`);
  } catch {
    results.push("No changes to commit or working tree clean.");
  }

  try {
    execSync("git push origin main", {
      cwd: PORTO_ROOT,
      stdio: "pipe",
      timeout: 30000,
    });
    results.push("Pushed to GitHub (origin/main).");
  } catch (err) {
    results.push(`Git push note: ${err.message}`);
  }

  try {
    const vercelOutput = execSync("npx vercel --prod --yes", {
      cwd: PORTO_ROOT,
      stdio: "pipe",
      timeout: 60000,
    }).toString("utf-8");
    results.push("Deployed to Vercel production.");
    const match = vercelOutput.match(/https:\/\/[a-zA-Z0-9\-\.]+\.vercel\.app/);
    if (match) {
      results.push(`Production URL: ${match[0]}`);
    } else {
      results.push("Production URL: https://porto-ivory-six.vercel.app");
    }
  } catch (err) {
    results.push(`Vercel deploy notice: ${err.message}`);
  }

  return results.join("\n");
}

const server = new Server(
  {
    name: "porto-cms",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "list_portfolio_content",
        description:
          "Lists existing projects, articles, and profile summary from the portfolio database.",
        inputSchema: {
          type: "object",
          properties: {
            type: {
              type: "string",
              enum: ["all", "projects", "articles"],
              description: "Which type of content to list. Defaults to 'all'.",
            },
          },
        },
      },
      {
        name: "publish_article",
        description:
          "Publish a new article/story to the portfolio website without writing code or editing files manually. Automatically creates slug, timestamps, and deploys to Vercel.",
        inputSchema: {
          type: "object",
          required: ["title", "content"],
          properties: {
            title: {
              type: "string",
              description: "Article title.",
            },
            content: {
              type: "string",
              description: "Article body in Markdown format.",
            },
            excerpt: {
              type: "string",
              description:
                "Short summary/subtitle. If omitted, generated automatically from content.",
            },
            category: {
              type: "string",
              description:
                "Category e.g. Engineering, Architecture, AI & ML, Career, Design System.",
              default: "Engineering",
            },
            tags: {
              type: "array",
              items: { type: "string" },
              description: "Tags list e.g. ['Next.js', 'AI', 'NLP'].",
            },
            coverImage: {
              type: "string",
              description:
                "Cover image URL or local web path e.g. /uploads/projects/banner.png.",
            },
            gallery: {
              type: "array",
              items: { type: "string" },
              description: "List of additional image URLs for the story carousel.",
            },
            readTime: {
              type: "string",
              description: "Estimated reading time e.g. '5 min read'.",
              default: "4 min read",
            },
            published: {
              type: "boolean",
              description: "Whether the article is published live.",
              default: true,
            },
            deploy: {
              type: "boolean",
              description:
                "Whether to automatically push to GitHub and deploy to Vercel production.",
              default: true,
            },
          },
        },
      },
      {
        name: "update_article",
        description:
          "Update an existing article by its ID or slug without manual coding.",
        inputSchema: {
          type: "object",
          required: ["id_or_slug"],
          properties: {
            id_or_slug: {
              type: "string",
              description: "Article ID (e.g. art-1) or slug.",
            },
            title: { type: "string" },
            content: { type: "string" },
            excerpt: { type: "string" },
            category: { type: "string" },
            tags: { type: "array", items: { type: "string" } },
            coverImage: { type: "string" },
            gallery: { type: "array", items: { type: "string" } },
            readTime: { type: "string" },
            published: { type: "boolean" },
            deploy: {
              type: "boolean",
              description: "Automatically commit and deploy to Vercel.",
              default: true,
            },
          },
        },
      },
      {
        name: "delete_article",
        description: "Delete an article by ID or slug.",
        inputSchema: {
          type: "object",
          required: ["id_or_slug"],
          properties: {
            id_or_slug: {
              type: "string",
              description: "Article ID or slug to delete.",
            },
            deploy: {
              type: "boolean",
              default: true,
            },
          },
        },
      },
      {
        name: "publish_project",
        description:
          "Upload and publish a new engineering project or case study to the portfolio. Handles slug, metrics, tags, and production deployment.",
        inputSchema: {
          type: "object",
          required: ["title", "summary", "content"],
          properties: {
            title: {
              type: "string",
              description: "Project title.",
            },
            summary: {
              type: "string",
              description:
                "Short punchy one-liner summarizing the project core value.",
            },
            content: {
              type: "string",
              description: "Technical case study content in Markdown.",
            },
            category: {
              type: "string",
              description:
                "Category e.g. Full-Stack, AI & Startup, Data & RevOps, Research & AI, Operations Engineering.",
              default: "Full-Stack",
            },
            tags: {
              type: "array",
              items: { type: "string" },
              description: "List of tech stack tags e.g. ['Python', 'FastAPI', 'Next.js'].",
            },
            coverImage: {
              type: "string",
              description:
                "Cover image web path e.g. /uploads/projects/my-dashboard.png.",
            },
            gallery: {
              type: "array",
              items: { type: "string" },
              description: "Array of screenshot paths for the interactive carousel.",
            },
            demoUrl: {
              type: "string",
              description: "Live demo URL, official paper OJS URL, or document link.",
            },
            githubUrl: {
              type: "string",
              description: "GitHub repository URL.",
            },
            client: {
              type: "string",
              description: "Client or organization name e.g. 99 Group / Rumah123.",
            },
            year: {
              type: "string",
              description: "Year completed e.g. 2026.",
            },
            featured: {
              type: "boolean",
              description: "Show featured badge on the card.",
              default: true,
            },
            stats: {
              type: "array",
              items: {
                type: "object",
                required: ["label", "value"],
                properties: {
                  label: { type: "string" },
                  value: { type: "string" },
                },
              },
              description:
                "Key metrics e.g. [{'label': 'Error Reduction', 'value': '~80%'}].",
            },
            deploy: {
              type: "boolean",
              description: "Automatically commit and deploy to Vercel.",
              default: true,
            },
          },
        },
      },
      {
        name: "update_project",
        description:
          "Update an existing project by its ID or slug without writing code.",
        inputSchema: {
          type: "object",
          required: ["id_or_slug"],
          properties: {
            id_or_slug: { type: "string" },
            title: { type: "string" },
            summary: { type: "string" },
            content: { type: "string" },
            category: { type: "string" },
            tags: { type: "array", items: { type: "string" } },
            coverImage: { type: "string" },
            gallery: { type: "array", items: { type: "string" } },
            demoUrl: { type: "string" },
            githubUrl: { type: "string" },
            client: { type: "string" },
            year: { type: "string" },
            featured: { type: "boolean" },
            stats: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  label: { type: "string" },
                  value: { type: "string" },
                },
              },
            },
            deploy: { type: "boolean", default: true },
          },
        },
      },
      {
        name: "delete_project",
        description: "Delete a project by ID or slug.",
        inputSchema: {
          type: "object",
          required: ["id_or_slug"],
          properties: {
            id_or_slug: { type: "string" },
            deploy: { type: "boolean", default: true },
          },
        },
      },
      {
        name: "upload_media",
        description:
          "Upload a local image file into the portfolio public assets directory (/public/uploads/...) so it can be used for covers, galleries, or article illustrations.",
        inputSchema: {
          type: "object",
          required: ["sourceFilePath"],
          properties: {
            sourceFilePath: {
              type: "string",
              description: "Absolute path to local image or media file.",
            },
            targetFilename: {
              type: "string",
              description:
                "Desired filename e.g. 'new-dashboard.png'. If omitted, original filename is sanitized.",
            },
            category: {
              type: "string",
              enum: ["projects", "articles"],
              description: "Subfolder under /uploads/. Defaults to 'projects'.",
              default: "projects",
            },
          },
        },
      },
      {
        name: "deploy_portfolio",
        description:
          "Trigger a full build, git push, and production Vercel deployment of the portfolio.",
        inputSchema: {
          type: "object",
          properties: {
            commitMessage: {
              type: "string",
              description: "Git commit message for the deployment.",
              default: "chore(portfolio): deploy latest updates to production",
            },
          },
        },
      },
      {
        name: "update_profile",
        description:
          "Update the developer profile information (bio, role, social links, skills) displayed on the website.",
        inputSchema: {
          type: "object",
          properties: {
            name: { type: "string" },
            title: { type: "string" },
            role: { type: "string" },
            bio: { type: "string" },
            location: { type: "string" },
            email: { type: "string" },
            github: { type: "string" },
            linkedin: { type: "string" },
            twitter: { type: "string" },
            status: { type: "string" },
            summary: { type: "string" },
            skills: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  category: { type: "string" },
                  level: { type: "number" },
                },
              },
            },
            deploy: { type: "boolean", default: true },
          },
        },
      },
    ],
  };
});

// Tool execution handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const db = await readDatabase();
  const now = new Date().toISOString();

  try {
    if (name === "list_portfolio_content") {
      const filterType = args?.type || "all";
      const result = {};

      if (filterType === "all" || filterType === "projects") {
        result.projects = db.projects.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          category: p.category,
          year: p.year,
          stats: p.stats,
          coverImage: p.coverImage,
          demoUrl: p.demoUrl,
        }));
      }

      if (filterType === "all" || filterType === "articles") {
        result.articles = db.articles.map((a) => ({
          id: a.id,
          slug: a.slug,
          title: a.title,
          category: a.category,
          readTime: a.readTime,
          published: a.published,
          claps: a.claps,
        }));
      }

      if (filterType === "all") {
        result.profile = {
          name: db.profile.name,
          title: db.profile.title,
          role: db.profile.role,
          location: db.profile.location,
        };
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }

    if (name === "publish_article") {
      const slug = slugify(args.title);
      const id = `art-${Date.now()}`;
      const excerpt =
        args.excerpt ||
        args.content
          .replace(/[#*`>]/g, "")
          .trim()
          .slice(0, 160) + "...";

      const newArticle = {
        id,
        slug,
        title: args.title,
        excerpt,
        content: args.content,
        category: args.category || "Engineering",
        tags: args.tags || ["Engineering", "Tech"],
        coverImage:
          args.coverImage ||
          "/uploads/projects/skillsy-banner.png",
        gallery: args.gallery || [],
        readTime: args.readTime || "4 min read",
        published: args.published ?? true,
        claps: 0,
        createdAt: now,
        updatedAt: now,
      };

      db.articles.unshift(newArticle);
      await writeDatabase(db);

      let deployOutput = "Deployment skipped (deploy: false)";
      if (args.deploy !== false) {
        deployOutput = runDeploy(`feat(article): publish ${args.title}`);
      }

      return {
        content: [
          {
            type: "text",
            text: [
              `Article "${args.title}" published successfully!`,
              `ID: ${id}`,
              `Slug: ${slug}`,
              `Local URL: http://localhost:3000/article/${slug}`,
              `Production URL: https://porto-ivory-six.vercel.app/article/${slug}`,
              "",
              "Deployment Log:",
              deployOutput,
            ].join("\n"),
          },
        ],
      };
    }

    if (name === "update_article") {
      const target = args.id_or_slug;
      const index = db.articles.findIndex(
        (a) => a.id === target || a.slug === target
      );

      if (index === -1) {
        throw new Error(`Article with ID or slug "${target}" not found.`);
      }

      const existing = db.articles[index];
      const updatedArticle = {
        ...existing,
        ...(args.title && {
          title: args.title,
          slug: slugify(args.title),
        }),
        ...(args.content && { content: args.content }),
        ...(args.excerpt && { excerpt: args.excerpt }),
        ...(args.category && { category: args.category }),
        ...(args.tags && { tags: args.tags }),
        ...(args.coverImage && { coverImage: args.coverImage }),
        ...(args.gallery && { gallery: args.gallery }),
        ...(args.readTime && { readTime: args.readTime }),
        ...(args.published !== undefined && { published: args.published }),
        updatedAt: now,
      };

      db.articles[index] = updatedArticle;
      await writeDatabase(db);

      let deployOutput = "Deployment skipped (deploy: false)";
      if (args.deploy !== false) {
        deployOutput = runDeploy(`feat(article): update ${updatedArticle.title}`);
      }

      return {
        content: [
          {
            type: "text",
            text: [
              `Article "${updatedArticle.title}" updated successfully!`,
              `Slug: ${updatedArticle.slug}`,
              `URL: https://porto-ivory-six.vercel.app/article/${updatedArticle.slug}`,
              "",
              "Deployment Log:",
              deployOutput,
            ].join("\n"),
          },
        ],
      };
    }

    if (name === "delete_article") {
      const target = args.id_or_slug;
      const initialCount = db.articles.length;
      db.articles = db.articles.filter(
        (a) => a.id !== target && a.slug !== target
      );

      if (db.articles.length === initialCount) {
        throw new Error(`Article with ID or slug "${target}" not found.`);
      }

      await writeDatabase(db);

      let deployOutput = "Deployment skipped (deploy: false)";
      if (args.deploy !== false) {
        deployOutput = runDeploy(`chore(article): delete article ${target}`);
      }

      return {
        content: [
          {
            type: "text",
            text: `Article "${target}" deleted successfully.\n\n${deployOutput}`,
          },
        ],
      };
    }

    if (name === "publish_project") {
      const slug = slugify(args.title);
      const id = `proj-${Date.now()}`;

      const newProject = {
        id,
        slug,
        title: args.title,
        summary: args.summary,
        content: args.content,
        category: args.category || "Full-Stack",
        tags: args.tags || ["Next.js", "TypeScript"],
        coverImage:
          args.coverImage ||
          "/uploads/projects/mortgage-dashboard-dark.png",
        gallery: args.gallery || (args.coverImage ? [args.coverImage] : []),
        demoUrl: args.demoUrl || "",
        githubUrl: args.githubUrl || "",
        featured: args.featured ?? true,
        client: args.client || "",
        year: args.year || new Date().getFullYear().toString(),
        stats: args.stats || [],
        createdAt: now,
        updatedAt: now,
      };

      db.projects.unshift(newProject);
      await writeDatabase(db);

      let deployOutput = "Deployment skipped (deploy: false)";
      if (args.deploy !== false) {
        deployOutput = runDeploy(`feat(project): add ${args.title}`);
      }

      return {
        content: [
          {
            type: "text",
            text: [
              `Project "${args.title}" published successfully!`,
              `ID: ${id}`,
              `Slug: ${slug}`,
              `Local URL: http://localhost:3000/project/${slug}`,
              `Production URL: https://porto-ivory-six.vercel.app/project/${slug}`,
              "",
              "Deployment Log:",
              deployOutput,
            ].join("\n"),
          },
        ],
      };
    }

    if (name === "update_project") {
      const target = args.id_or_slug;
      const index = db.projects.findIndex(
        (p) => p.id === target || p.slug === target
      );

      if (index === -1) {
        throw new Error(`Project with ID or slug "${target}" not found.`);
      }

      const existing = db.projects[index];
      const updatedProject = {
        ...existing,
        ...(args.title && {
          title: args.title,
          slug: slugify(args.title),
        }),
        ...(args.summary && { summary: args.summary }),
        ...(args.content && { content: args.content }),
        ...(args.category && { category: args.category }),
        ...(args.tags && { tags: args.tags }),
        ...(args.coverImage && { coverImage: args.coverImage }),
        ...(args.gallery && { gallery: args.gallery }),
        ...(args.demoUrl !== undefined && { demoUrl: args.demoUrl }),
        ...(args.githubUrl !== undefined && { githubUrl: args.githubUrl }),
        ...(args.client !== undefined && { client: args.client }),
        ...(args.year !== undefined && { year: args.year }),
        ...(args.featured !== undefined && { featured: args.featured }),
        ...(args.stats && { stats: args.stats }),
        updatedAt: now,
      };

      db.projects[index] = updatedProject;
      await writeDatabase(db);

      let deployOutput = "Deployment skipped (deploy: false)";
      if (args.deploy !== false) {
        deployOutput = runDeploy(`feat(project): update ${updatedProject.title}`);
      }

      return {
        content: [
          {
            type: "text",
            text: [
              `Project "${updatedProject.title}" updated successfully!`,
              `Slug: ${updatedProject.slug}`,
              `URL: https://porto-ivory-six.vercel.app/project/${updatedProject.slug}`,
              "",
              "Deployment Log:",
              deployOutput,
            ].join("\n"),
          },
        ],
      };
    }

    if (name === "delete_project") {
      const target = args.id_or_slug;
      const initialCount = db.projects.length;
      db.projects = db.projects.filter(
        (p) => p.id !== target && p.slug !== target
      );

      if (db.projects.length === initialCount) {
        throw new Error(`Project with ID or slug "${target}" not found.`);
      }

      await writeDatabase(db);

      let deployOutput = "Deployment skipped (deploy: false)";
      if (args.deploy !== false) {
        deployOutput = runDeploy(`chore(project): delete project ${target}`);
      }

      return {
        content: [
          {
            type: "text",
            text: `Project "${target}" deleted successfully.\n\n${deployOutput}`,
          },
        ],
      };
    }

    if (name === "upload_media") {
      const source = args.sourceFilePath;
      if (!fsSync.existsSync(source)) {
        throw new Error(`Source file does not exist: ${source}`);
      }

      const category = args.category || "projects";
      const destDir = path.join(UPLOADS_DIR, category);
      await fs.mkdir(destDir, { recursive: true });

      const ext = path.extname(source);
      const baseName = args.targetFilename || path.basename(source);
      const safeFilename = slugify(path.basename(baseName, ext)) + ext;
      const destPath = path.join(destDir, safeFilename);

      await fs.copyFile(source, destPath);

      const relativeUrl = `/uploads/${category}/${safeFilename}`;
      return {
        content: [
          {
            type: "text",
            text: [
              `File copied successfully!`,
              `Destination: ${destPath}`,
              `Web URL: ${relativeUrl}`,
              `Usage: pass this web URL into coverImage or gallery of your project/article.`,
            ].join("\n"),
          },
        ],
      };
    }

    if (name === "deploy_portfolio") {
      const msg = args.commitMessage || "chore(portfolio): deploy latest updates to production";
      const log = runDeploy(msg);
      return {
        content: [
          {
            type: "text",
            text: `Deployment completed.\n\n${log}`,
          },
        ],
      };
    }

    if (name === "update_profile") {
      const fields = [
        "name",
        "title",
        "role",
        "bio",
        "location",
        "email",
        "github",
        "linkedin",
        "twitter",
        "status",
        "summary",
        "skills",
      ];

      for (const field of fields) {
        if (args[field] !== undefined) {
          db.profile[field] = args[field];
        }
      }

      await writeDatabase(db);

      let deployOutput = "Deployment skipped (deploy: false)";
      if (args.deploy !== false) {
        deployOutput = runDeploy(`feat(profile): update developer profile`);
      }

      return {
        content: [
          {
            type: "text",
            text: `Profile updated successfully.\n\n${deployOutput}`,
          },
        ],
      };
    }

    throw new Error(`Unknown tool: ${name}`);
  } catch (error) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Error executing ${name}: ${error.message}`,
        },
      ],
    };
  }
});

// Start server on stdio transport
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write("Porto CMS MCP Server running on stdio.\n");
}

main().catch((err) => {
  process.stderr.write(`Fatal MCP Server Error: ${err.stack || err}\n`);
  process.exit(1);
});
