import type { ArticleSource } from "../types.ts";
import { eyeCareArticles } from "./eye-care.ts";
import { eyewearArticles } from "./eyewear.ts";
import { lifestyleArticles } from "./lifestyle.ts";
import { studioUpdateArticles } from "./studio-updates.ts";

export const articleSources: readonly ArticleSource[] = [
  ...eyeCareArticles,
  ...eyewearArticles,
  ...lifestyleArticles,
  ...studioUpdateArticles,
];
