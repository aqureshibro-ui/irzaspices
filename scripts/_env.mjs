/**
 * Shared QA environment.
 *
 * The C: drive on this machine is full (0 bytes free), so Chromium refuses to
 * create its temporary profile and the browser launch hangs. Every QA script
 * must import this module BEFORE launching a browser so the profile is
 * created on D: instead.
 */
import { mkdirSync } from "node:fs";

export const TMP_DIR = "D:\\tmp";
mkdirSync(TMP_DIR, { recursive: true });

process.env.TEMP = TMP_DIR;
process.env.TMP = TMP_DIR;
process.env.TMPDIR = TMP_DIR;

export const CHROME =
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
export const EDGE =
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

export const LAUNCH_ARGS = ["--no-sandbox", "--disable-dev-shm-usage"];
