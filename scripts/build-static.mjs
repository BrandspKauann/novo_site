import { applySearch, syncReact } from './apply-search.mjs';
import { cp, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generateSitemap } from "./generate-sitemap.mjs";
import { generateStaticContent } from "./generate-static-content.mjs";
import { generateSeoShells } from "./generate-seo-shells.mjs";
import { connectSpecialistForm } from "./connect-specialist-form.mjs";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const siteDir = path.join(rootDir, "site");
const distDir = path.join(rootDir, "dist");

await generateStaticContent();
await generateSitemap();
await generateSeoShells();

await rm(distDir, { recursive: true, force: true });
await cp(siteDir, distDir, { recursive: true });
await connectSpecialistForm(distDir);

console.log(`Static site copied to ${distDir}`);

applySearch(distDir);
syncReact(distDir);
