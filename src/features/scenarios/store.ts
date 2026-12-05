"use client";

import { z } from "zod";
import { scenarioSchema } from "@/lib/scenario/simulate";
import { useStored } from "@/lib/store";
import type { SavedScenario } from "@/lib/types";

export const MAX_SAVED = 20;
const savedSchema = z.array(z.object({ id: z.string(), createdAt: z.string(), input: scenarioSchema }));
const isSaved = (v: unknown) => savedSchema.safeParse(v).success;
const NONE: SavedScenario[] = [];

export function useSavedScenarios() {
  return useStored("scenarios", NONE, isSaved);
}
