/*
✨ CoonDev • https://dev.coonlink.com/

 ▄█▄    ████▄ ████▄    ▄   ██▄   ▄███▄      ▄
 █▀ ▀▄  █   █ █   █     █  █  █  █▀   ▀      █
 █   ▀  █   █ █   █ ██   █ █   █ ██▄▄   █     █
 █▄  ▄▀ ▀████ ▀████ █ █  █ █  █  █▄   ▄▀ █    █
 ▀███▀              █  █ █ ███▀  ▀███▀    █  █
                    █   ██                 █▐
                                           ▐
*/

import {connection} from "next/server";
import {CDN} from "./mangaCDN";
export type Chapter = {title: string; folder: string; cover: string; back: string; frames: string[]};
const words = ["первая", "вторая", "третья", "четвертая", "четвёртая", "пятая", "шестая", "седьмая", "восьмая", "девятая", "десятая"];

const rank = (name: string) => {
  const num = name.match(/\d+/);
  if (num) return Number(num[0]);
  const word = words.findIndex(w => name.toLowerCase().includes(w));
  return word === -1 ? 1000 : word + 1;
};

export async function getChapters(): Promise<Chapter[]> {
  await connection();
  try {
    const res = await fetch(`${CDN}/manga/chapters.json`);
    if (!res.ok) throw new Error(`Failed to load chapters: ${res.status}`);
    const manifest: Record<string, Partial<Chapter>> = await res.json();
    return Object.entries(manifest).map(([folder, entry]) => ({title: entry?.title ?? folder.replace(/^Chapter\.?\s*/i, "Chapter "), folder, cover: entry?.cover ?? "cover.webp", back: entry?.back ?? "back.webp", frames: entry?.frames ?? []})).sort((a, b) => rank(a.folder) - rank(b.folder) || a.folder.localeCompare(b.folder, "ru"));
  } catch (err) {
    console.error("getChapters failed:", err);
    return [];
  }
}
