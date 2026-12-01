import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { LESSON_AUDIO } from "./index";
import type { LessonAudioGuide } from "./types";

/**
 * Server/build-time loader for a single lesson's audio guide (d001–d180).
 * Strips generator-only fields (`ttsText`, `stylePrompt`) so each static lesson page
 * embeds only ~4 KB of readable Thai transcript + MP3 cue metadata.
 */
export function loadLessonAudioForPage(lessonId: string): {
  guide?: LessonAudioGuide;
  verified: boolean;
} {
  const verified = Boolean(LESSON_AUDIO[lessonId]);
  const jsonPath = resolve(process.cwd(), "src/content/audio", `${lessonId}.json`);
  if (!existsSync(jsonPath)) {
    return { guide: LESSON_AUDIO[lessonId], verified };
  }
  const raw = JSON.parse(readFileSync(jsonPath, "utf-8")) as LessonAudioGuide;
  const slimGuide: LessonAudioGuide = {
    lessonId: raw.lessonId,
    voiceLabel: raw.voiceLabel,
    voiceId: raw.voiceId,
    introNote: raw.introNote,
    cues: raw.cues.map((c) => ({
      sectionId: c.sectionId,
      label: c.label,
      src: c.src,
      script: c.script,
      ttsText: "",
      ...(c.pauseAfter ? { pauseAfter: c.pauseAfter } : {}),
    })),
  };
  return { guide: slimGuide, verified };
}
