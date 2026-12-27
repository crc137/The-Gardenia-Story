import {readFileSync, readdirSync} from "node:fs";
import path from "node:path";
import {connection} from "next/server";

export type Chapter = {title: string; folder: string; cover: string; back: string; frames: string[]};

const words = ["первая", "вторая", "третья", "четвертая", "четвёртая", "пятая", "шестая", "седьмая", "восьмая", "девятая", "десятая"];
const rank = (name: string) => {
  const num = name.match(/\d+/);
  if (num) return Number(num[0]);
  const word = words.findIndex(w => name.toLowerCase().includes(w));
  return word === -1 ? 1000 : word + 1;
};
const frameRank = (name: string) => {
  const num = name.match(/\d+/);
  return num ? Number(num[0]) : 1000;
};

export async function getChapters(): Promise<Chapter[]> {
  await connection();
  const dir = path.join(process.cwd(), "public", "manga");
  let manifest: Record<string, Partial<Chapter>> = {};
  try {
    manifest = JSON.parse(readFileSync(path.join(dir, "chapters.json"), "utf8"));
  } catch {}
  return readdirSync(dir, {withFileTypes: true})
    .filter(e => e.isDirectory() && !e.name.startsWith("."))
    .map(e => {
      const files = readdirSync(path.join(dir, e.name)).filter(f => /\.(webp|png|jpe?g|avif)$/i.test(f));
      const entry = manifest[e.name] ?? {};
      const cover = entry.cover ?? files.find(f => /^cover\./i.test(f)) ?? "cover.webp";
      const back = entry.back ?? files.find(f => /^back\./i.test(f)) ?? "back.webp";
      const frames = entry.frames ?? files
        .filter(f => !/^(cover|back)\./i.test(f))
        .sort((a, b) => frameRank(a) - frameRank(b) || a.localeCompare(b, "en"));
      return {title: entry.title ?? e.name.replace(/^Chapter\.?\s*/i, "Chapter "), folder: e.name, cover, back, frames};
    })
    .sort((a, b) => rank(a.folder) - rank(b.folder) || a.folder.localeCompare(b.folder, "ru"));
}
