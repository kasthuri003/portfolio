import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { DriveFileInfo } from "./drive";
import { lookupDrivePreview } from "./drive.lookup.server";

export type { DriveFileInfo };

const urlInput = z.object({ url: z.string().trim().url().max(1000) });

/** Looks up a public Google Drive file link; null when it isn't a readable Drive file. */
export const getDrivePreview = createServerFn({ method: "GET" })
  .inputValidator((d) => urlInput.parse(d))
  .handler(async ({ data }): Promise<DriveFileInfo | null> => lookupDrivePreview(data.url));
