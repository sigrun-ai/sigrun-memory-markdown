/**
 * The memory extension's shared (operator) settings schema (settings
 * rework, Task 6): `limits` is the whole surface — the per-file character
 * budgets `USER.md` and `MEMORY.md` are held to. The declared checked read
 * applies `DEFAULT_LIMITS` and repairs malformed stored values to them,
 * which is the deleted `mergeLimits` parser's gentle-parse posture.
 */
import { type Static } from "@earendil-works/pi-schema";
/**
 * The host contract for an exported schema.
 *
 * `tsc --declaration` cannot name pi-schema's private `STATIC` brand on an
 * exported const (TS4023), and annotating the const itself would erase the
 * schema's `Static` type at every use. So the const keeps its inferred type and
 * the emitted .d.ts names THIS alias instead.
 */
export type SettingsJsonSchema = Readonly<Record<string, unknown>>;
/**
 * The `x-sigrun-*` keywords are sigrun's own settings contract: the settings
 * form reads them, and pi-schema's `Annotations` type names none of them.
 * Merging them into that interface widens what every builder accepts, so the
 * schema below reads exactly as its JSON does — no cast, and `Static<...>`
 * keeps describing the settings object.
 */
declare module "@earendil-works/pi-schema" {
    interface Annotations<T = unknown> {
        "x-sigrun-apply"?: "live" | "restart";
        "x-sigrun-summary"?: readonly string[];
        "x-sigrun-key"?: string;
        "x-sigrun-env"?: string;
        "x-sigrun-overridable"?: boolean;
        "x-sigrun-model"?: string;
        "x-sigrun-inherit"?: boolean;
    }
}
export declare const MEMORY_MARKDOWN_SETTINGS_SCHEMA: import("@earendil-works/pi-schema").Schema<{
    limits: {
        user: number;
        memory: number;
    };
}>;
export type MemoryMarkdownSettings = Static<typeof MEMORY_MARKDOWN_SETTINGS_SCHEMA>;
