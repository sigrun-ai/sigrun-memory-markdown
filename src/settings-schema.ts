/**
 * The memory extension's shared (operator) settings schema (settings
 * rework, Task 6): `limits` is the whole surface — the per-file character
 * budgets `USER.md` and `MEMORY.md` are held to. The declared checked read
 * applies `DEFAULT_LIMITS` and repairs malformed stored values to them,
 * which is the deleted `mergeLimits` parser's gentle-parse posture.
 */

import { num, obj, type Static } from "@earendil-works/pi-schema";

import { DEFAULT_LIMITS } from "./files.js";

/**
 * Widen a TypeBox schema to the host's structural JSON-Schema contract
 * (`SettingsJsonSchema = Readonly<Record<string, unknown>>`): TypeBox's
 * TObject carries no string index signature, but every schema it builds
 * IS a plain JSON object. The `Static` type stays on the original.
 */
/**
 * Widen a pi-schema schema to the host's structural JSON-Schema contract
 * (`SettingsJsonSchema = Readonly<Record<string, unknown>>`).
 *
 * The annotation is load-bearing for DECLARATION EMIT as well as for the host
 * contract: pi-schema brands its schemas with a private `STATIC` symbol, which
 * `tsc --declaration` cannot name in an exported const (TS4023). Naming the
 * type here gives the emitted .d.ts something it can write.
 */
function asJsonSchema<T extends object>(schema: T): T & Readonly<Record<string, unknown>> {
	return schema as T & Readonly<Record<string, unknown>>;
}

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
 * One file's budget. The old parser honoured any finite number above zero
 * (a fraction included) and fell back to the default for everything else,
 * so the bound is the same strict `> 0` and the default carries the
 * fallback.
 */
function budget(title: string, description: string, defaultValue: number) {
	return num({
		title,
		description,
		exclusiveMinimum: 0,
		default: defaultValue,
		// Read once at first use, memoized for the boot.
		"x-sigrun-apply": "restart",
	});
}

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

export const MEMORY_MARKDOWN_SETTINGS_SCHEMA = (obj({
	limits: obj(
		{
			user: budget("USER", "Character budget for USER.md.", DEFAULT_LIMITS.user),
			memory: budget("MEMORY", "Character budget for MEMORY.md.", DEFAULT_LIMITS.memory),
		},
		{
			title: "Limits",
			description:
				"Hard character budget per memory file; a malformed or non-positive value falls back to its default.",
			// A malformed block as a whole is replaced by the defaults, the
			// same whole-block fallback the old parser had.
			default: { user: DEFAULT_LIMITS.user, memory: DEFAULT_LIMITS.memory },
		},
	),
}, { open: true }));

export type MemoryMarkdownSettings = Static<typeof MEMORY_MARKDOWN_SETTINGS_SCHEMA>;
