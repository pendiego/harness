// pstack autopilot: /ps-* stage commands and automatic stage hooks.
// Config: ~/.omp/agent/pstack-autopilot.json {"mode": "advise" | "enforce" | "off"}; absent means advise.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";

type Mode = "advise" | "enforce" | "off";

interface Ctx {
	cwd: string;
	mode?: string;
	agent?: { kind?: string };
	sessionManager: { getSessionId(): string };
	ui: {
		notify(message: string, type?: "info" | "warning" | "error"): void;
		confirm(title: string, message: string): Promise<boolean>;
	};
	sessionModes?: { set(request: Record<string, unknown>): Promise<{ ok: boolean; message?: string }> };
}

interface Pi {
	on<Event>(name: string, handler: (event: Event, ctx: Ctx) => unknown): void;
	registerCommand(
		name: string,
		options: { description: string; handler: (args: string, ctx: Ctx) => Promise<void> },
	): void;
	exec(command: string, args: string[], options?: { cwd?: string; timeout?: number }): Promise<{ stdout: string; code: number }>;
	sendUserMessage(content: string): Promise<void>;
	sendMessage(message: { customType: string; content: string; display: boolean; excludeFromContext: boolean }): void;
}

interface BeforeStartEvent {
	systemPrompt: string[];
}

interface ToolCallEvent {
	toolName: string;
	input?: Record<string, unknown>;
}

interface ShutdownEvent {
	signal?: AbortSignal;
}

// files: path -> content id, for every file that differs from HEAD or is untracked.
interface Snapshot {
	fp: string;
	head: string;
	files: Map<string, string>;
}

interface SessionState {
	base?: Snapshot;
	inTurn: boolean;
	changed: boolean;
	cleanedFp?: string;
	cleanedOnce: boolean;
	reflectRead: boolean;
	nudged: Set<string>;
	shutdownAsked: boolean;
	prFormatBlocked: boolean;
	commitBlocked: Set<string>;
}

const CONFIG = join(homedir(), ".omp", "agent", "pstack-autopilot.json");
const MARKER = "[pstack-autopilot]";
const PREFIX =
	"[pstack] Read each skill:// URL named below (skill://<name>, or skill://pstack/<name> if that is how the skill list names it) and follow it.";
const NON_CODE = /\.(md|txt)$|\.lock$|lockb?$|-lock\.(json|ya?ml)$/i;
const SKILL_READ = /^skill:\/\/(pstack\/)?(deslop|no-comments|reflect)(\/|$)/;
const HASH_LIMIT = 256 * 1024;

const STAGES = [
	{
		name: "Plan",
		when: [
			"When a report is vague or noisy → ask /poteto-mode to restate it first, no code yet",
			"When you must change code you do not know → you are in Plan: start with /how",
			"When a job is too big or too risky for one playbook → you are in Plan: /figure-it-out designs the run",
			"When you will walk away and review later → set up the decision log first (/show-me-your-work)",
			"When the goal is fuzzy before any code → /intent-brief",
		],
	},
	{
		name: "Design",
		when: [
			"When new code crosses a function boundary → you are in Design: /architect",
			"When one attempt would lock in the wrong shape → you are in Design: /arena",
			"When an open question can be answered by running something → run the Prototype playbook, not a debate",
			"When a contested design is expensive to reverse → /architect, then /interrogate before shipping",
		],
	},
	{
		name: "Build",
		when: [
			"When the shape is settled and you start writing → you are in Build",
			"When a bug has a cheap local test path → /tdd, then fix",
			"When you touch .ts or .tsx → /typescript-best-practices",
			"When the diff is ready to commit → /deslop, then /no-comments before review",
		],
	},
	{
		name: "Test",
		when: [
			"When you finished a change → you are in Test: state the finish condition and run the real thing",
			"When nothing can drive the app → /create-verification-skill",
			"When a small diff worries you → /blast-radius",
			"When you measured a speedup → /benchmark-checklist before you report it",
			"When the diff is ready to attack → /interrogate",
		],
	},
	{
		name: "Deploy",
		when: [
			"When the work is verified and you open the PR → you are in Deploy: Opening a PR playbook",
			"When a PR has conflicts, review comments or red CI → /poteto-mode babysit this PR",
			"When you are ready to land a stack → /poteto-mode land the stack (Shipping playbook)",
			"When you ship to an environment → /deploy-and-rollback",
		],
	},
	{
		name: "Maintain",
		when: ["When a release is live and you watch it → /post-release-watch"],
	},
];

const COMMAND_LINES = [
	"  /pstack            this map",
	"  /ps-plan <task>    restate the goal, smallest change, intent brief",
	"  /ps-design <task>  architect, arena, prototype, interrogate",
	"  /ps-build <task>   poteto-mode routing, tdd, typescript rules",
	"  /ps-clean          deslop then no-comments over the diff",
	"  /ps-prove          prove on the real artifact, blast radius",
	"  /ps-attack         interrogate plus thermo-nuclear review",
	"  /ps-ship           open the PR and babysit it",
	"  /ps-land           shipping playbook (merge is confirmed by you)",
	"  /ps-deploy         deploy-and-rollback",
	"  /ps-watch          post-release-watch",
	"  /ps-auto <goal>    goal mode, plan through ship; stops before merge or deploy",
	"  /ps-pickup         resume from .audit/ and recall",
	"  /ps-wrap           reflect, correct, what I got done today",
];

const AUTOPILOT_SECTION = [
	MARKER,
	"Stage triggers (read the named skill before acting; a pstack skill may be listed as skill://pstack/<name>):",
	"- Plan: vague report → skill://poteto-mode restates it, no code yet; unknown code → skill://how (why → skill://why); big or risky → skill://figure-it-out; unattended → skill://show-me-your-work; goal fuzzy → skill://intent-brief.",
	"- Design: cross-function code → skill://architect; wrong-shape risk → skill://arena; question answerable by running → skill://poteto-mode/playbooks/prototype.md; contested and costly to reverse → skill://interrogate.",
	"- Build: settled shape → skill://poteto-mode routing; cheap test path → skill://tdd; .ts/.tsx → skill://typescript-best-practices.",
	"- Test: state the finish condition and run the real artifact (skill://principle-prove-it-works); nothing drives the app → skill://create-verification-skill; small scary diff → skill://blast-radius; measured speedup → skill://benchmark-checklist; ready to attack → skill://interrogate.",
	"- Deploy: verified and opening a PR → skill://poteto-mode/playbooks/opening-a-pr.md; red CI, conflicts, comments → skill://poteto-mode/playbooks/babysit.md; landing a stack → skill://poteto-mode/playbooks/shipping.md; deploying → skill://deploy-and-rollback.",
	"- Maintain: live release → skill://post-release-watch.",
	"Commands the user may type: /pstack, /ps-plan, /ps-design, /ps-build, /ps-clean, /ps-prove, /ps-attack, /ps-ship, /ps-land, /ps-deploy, /ps-watch, /ps-auto, /ps-pickup, /ps-wrap.",
	"Before you finish a code change: run skill://deslop then skill://no-comments over the diff, and prove it on the real artifact.",
	"Merge and deploy need the user's explicit go-ahead.",
].join("\n");

const WRAP_BODY =
	"Wrap up the session. Read skill://reflect and route this session's learnings into skill edits. Read skill://correct and make any recurring mistake impossible. Read skill://what-did-i-get-done for today's authored commits and give me a short update.";

const MERGE_BLOCK =
	"pstack-autopilot: gh pr merge needs --match-head-commit <sha of the head you verified> (shipping playbook), and only with the user's go-ahead. Set mode to off in ~/.omp/agent/pstack-autopilot.json to disable this guard.";
const PR_FORMAT =
	"pstack-autopilot: rewrite this PR per skill://poteto-mode/playbooks/opening-a-pr.md, then run the command again. Title `type(scope): subject` (72 chars max). Body sections in order, dropping empty ones: ## Why, ## What changed, ## Scope, ## Tradeoffs, ## Blast Radius, ## Verification. Not --draft. Run skill://deslop over the diff first if you have not.";
const COMMIT_NUDGE =
	"[pstack-autopilot] This commit went in before deslop and no-comments ran on its diff. Read skill://deslop and skill://no-comments, run them over this change, and fix findings in a follow-up commit.";
const COMMIT_BLOCK =
	"pstack-autopilot (enforce): run skill://deslop then skill://no-comments over this diff before committing, then commit again.";

const sessions = new Map<string, SessionState>();

function mode(): Mode {
	try {
		const value = JSON.parse(readFileSync(CONFIG, "utf8")).mode;
		return value === "enforce" || value === "off" ? value : "advise";
	} catch {
		return "advise";
	}
}

function isMain(ctx: Ctx): boolean {
	return ctx.agent?.kind === "main";
}

function stateOf(ctx: Ctx): SessionState {
	const id = ctx.sessionManager.getSessionId();
	let state = sessions.get(id);
	if (!state) {
		state = { inTurn: false, changed: false, cleanedOnce: false, reflectRead: false, nudged: new Set(), shutdownAsked: false, prFormatBlocked: false, commitBlocked: new Set() };
		sessions.set(id, state);
	}
	return state;
}

function sha1(content: string | Buffer): string {
	return createHash("sha1").update(content).digest("hex");
}

async function git(pi: Pi, cwd: string, args: string[]): Promise<string | undefined> {
	try {
		const result = await pi.exec("git", args, { cwd, timeout: 10_000 });
		return result.code === 0 ? result.stdout : undefined;
	} catch {
		return undefined;
	}
}

function untrackedId(root: string, path: string): string {
	try {
		const abs = join(root, path);
		const info = statSync(abs);
		return info.size <= HASH_LIMIT ? sha1(readFileSync(abs)) : `${info.size}:${info.mtimeMs}`;
	} catch {
		return "unreadable";
	}
}

async function snapshot(pi: Pi, cwd: string): Promise<Snapshot | undefined> {
	const root = (await git(pi, cwd, ["rev-parse", "--show-toplevel"]))?.trim();
	if (!root) return undefined;
	const head = (await git(pi, cwd, ["rev-parse", "HEAD"]))?.trim() ?? "";
	const patch = (await git(pi, cwd, ["diff", "HEAD"])) ?? "";
	const status = (await git(pi, cwd, ["status", "--porcelain", "-uall"])) ?? "";
	const files = new Map<string, string>();
	for (const section of patch.split(/^(?=diff --git )/m)) {
		const header = /^diff --git a\/.+ b\/(.+)$/m.exec(section);
		if (header) files.set(header[1], sha1(section));
	}
	for (const line of status.split("\n")) {
		if (line.startsWith("?? ")) {
			const path = line.slice(3).replace(/^"|"$/g, "");
			files.set(path, untrackedId(root, path));
		}
	}
	const digest = [...files.entries()]
		.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
		.map(([path, id]) => `${path}\0${id}`)
		.join("\n");
	return { fp: sha1(digest), head, files };
}

function changedCode(base: Map<string, string>, now: Map<string, string>): string[] {
	const paths = new Set([...base.keys(), ...now.keys()]);
	return [...paths].filter(path => base.get(path) !== now.get(path) && !NON_CODE.test(path)).sort();
}

async function committedCode(pi: Pi, cwd: string, from: Snapshot, to: Snapshot): Promise<string[]> {
	if (!from.head || !to.head || from.head === to.head) return [];
	const names = (await git(pi, cwd, ["diff", "--name-only", from.head, to.head])) ?? "";
	return names.split("\n").filter(path => path && !NON_CODE.test(path));
}

async function openPr(pi: Pi, cwd: string): Promise<boolean> {
	try {
		const result = await pi.exec("gh", ["pr", "view", "--json", "state", "-q", ".state"], { cwd, timeout: 8_000 });
		return result.code === 0 && result.stdout.trim() === "OPEN";
	} catch {
		return false;
	}
}

async function nextStep(pi: Pi, cwd: string): Promise<string> {
	if ((await git(pi, cwd, ["rev-parse", "--is-inside-work-tree"]))?.trim() !== "true") {
		return "not a git repo: start with /ps-plan <task>.";
	}
	if ((await git(pi, cwd, ["status", "--porcelain"]))?.trim()) return "dirty tree: run /ps-clean, then /ps-prove.";
	const ahead = Number(await git(pi, cwd, ["rev-list", "--count", "@{u}..HEAD"]));
	if (ahead === 0) return "clean and in sync: /ps-plan <task> for the next change, or /ps-watch after a release.";
	const pr = await openPr(pi, cwd);
	return pr
		? "commits ahead and a PR is open: /ps-ship (babysit CI and comments)."
		: "clean tree with commits ahead: /ps-ship (open the PR).";
}

function auditFiles(cwd: string): string[] {
	try {
		return readdirSync(join(cwd, ".audit")).filter(name => /\.tsv$|\.todo\.md$/.test(name));
	} catch {
		return [];
	}
}

function nudge(changed: string[], redo: boolean): string {
	const files = changed.slice(0, 8).join(", ");
	const ts = changed.some(file => /\.tsx?$/.test(file))
		? " Changed .ts/.tsx files: also follow skill://typescript-best-practices."
		: "";
	const head = redo
		? "deslop and no-comments ran earlier this session, but the diff changed since."
		: "deslop and no-comments have not run on this diff.";
	return `${MARKER} Code changed this turn (${files}); ${head} Before you finish: read skill://deslop and follow it over the diff, then skill://no-comments.${ts} Prove the change on the real artifact (skill://principle-prove-it-works), then finish.`;
}

function mapText(next: string): string {
	const lines = ["pstack map: Plan → Design → Build → Test → Deploy → Maintain", ""];
	for (const stage of STAGES) {
		lines.push(stage.name);
		for (const when of stage.when) lines.push(`  ${when}`);
	}
	lines.push("", "Commands", ...COMMAND_LINES, "", `Next step: ${next}`);
	return lines.join("\n");
}

function send(pi: Pi, ctx: Ctx, text: string): void {
	pi.sendUserMessage(text).catch(error => {
		ctx.ui.notify(`pstack: ${error instanceof Error ? error.message : String(error)}`, "warning");
	});
}

function skillCommand(
	pi: Pi,
	name: string,
	description: string,
	usage: string | undefined,
	body: (task: string) => string,
): void {
	pi.registerCommand(name, {
		description,
		handler: async (args, ctx) => {
			const task = args.trim();
			if (usage && !task) {
				ctx.ui.notify(`Usage: /${name} ${usage}`, "warning");
				return;
			}
			send(pi, ctx, `${PREFIX}\n${body(task)}`);
		},
	});
}

export default function (pi: Pi) {
	pi.registerCommand("pstack", {
		description: "Show the pstack stage map and the next step for this repo",
		handler: async (_args, ctx) => {
			const next = await nextStep(pi, ctx.cwd);
			pi.sendMessage({ customType: "pstack-autopilot", content: mapText(next), display: true, excludeFromContext: true });
		},
	});

	skillCommand(pi, "ps-plan", "Plan a task: restate the goal and the smallest change", "<task>", task =>
		[
			`Plan: ${task}`,
			"Restate the goal and the smallest change first (skill://poteto-mode first-message rule). Read skill://intent-brief for the goal and its constraints.",
			"For code you do not know, read skill://how (and skill://why for rationale). If the job is big or risky, read skill://figure-it-out and use it to design the run. If it will run unattended, read skill://show-me-your-work first.",
			"No code edits in this step.",
		].join("\n"),
	);

	skillCommand(pi, "ps-design", "Design a task: architect, arena, prototype, interrogate", "<task>", task =>
		[
			`Design: ${task}`,
			"Read skill://architect and shape the change with it. If one attempt could lock in the wrong shape, read skill://arena.",
			"If an open question can be answered by running something, follow skill://poteto-mode/playbooks/prototype.md and run it instead of debating.",
			"If the design is contested and expensive to reverse, read skill://interrogate before anything ships.",
		].join("\n"),
	);

	skillCommand(pi, "ps-build", "Build a task: poteto-mode routing, tdd, typescript rules", "<task>", task =>
		[
			`Build: ${task}`,
			"Route the work with skill://poteto-mode: feature, bug-fix or refactoring playbook under skill://poteto-mode/playbooks/.",
			"If a cheap local test path exists, follow skill://tdd first. For .ts or .tsx files follow skill://typescript-best-practices.",
		].join("\n"),
	);

	skillCommand(pi, "ps-clean", "Clean the current diff with deslop, then no-comments", undefined, () =>
		"Clean the current diff: read skill://deslop and follow it over the diff, then read skill://no-comments and follow it. Change no behaviour.",
	);

	skillCommand(pi, "ps-prove", "Prove the change on the real artifact", undefined, () =>
		[
			"Prove the change. State the finish condition in one line, then run the real artifact, not a compile or a proxy (skill://principle-prove-it-works).",
			"Read skill://blast-radius for what else the diff could break. If you measured any number, read skill://benchmark-checklist before reporting it.",
			"If nothing can drive the app, read skill://create-verification-skill first.",
		].join("\n"),
	);

	skillCommand(pi, "ps-attack", "Attack the current diff: interrogate and a quality review", undefined, () =>
		"Attack the current diff: read skill://interrogate and follow it, then read skill://thermo-nuclear-code-quality-review (or skill://thermos for a combined bug, security and quality audit). Report proven findings only.",
	);

	skillCommand(pi, "ps-ship", "Open the PR and babysit it until mergeable", undefined, () =>
		"Ship: read skill://poteto-mode/playbooks/opening-a-pr.md and follow it. Then read skill://poteto-mode/playbooks/babysit.md and follow it until CI is green and review comments are handled, using skill://fix-ci, skill://fix-merge-conflicts and skill://get-pr-comments as needed. Do not merge; merging is /ps-land.",
	);

	skillCommand(pi, "ps-land", "Land the PR under the shipping playbook guards", undefined, () =>
		"Land: read skill://poteto-mode/playbooks/shipping.md and follow it, including its guards (for example gh pr merge --match-head-commit). This command is the user's go-ahead to merge; merge nothing else.",
	);

	skillCommand(pi, "ps-deploy", "Deploy with a rollback plan", undefined, () =>
		"Deploy: read skill://deploy-and-rollback and follow it. Confirm the target and the rollback path before the deploy step.",
	);

	skillCommand(pi, "ps-watch", "Watch a live release", undefined, () =>
		"Watch the release: read skill://post-release-watch and follow it.",
	);

	skillCommand(pi, "ps-pickup", "Resume where the last session stopped", undefined, () =>
		"Pick up where the last session stopped: read skill://poteto-mode/playbooks/session-pickup.md and follow it, and read skill://recall. If .audit/ holds TSV or todo files, use them as the work list.",
	);

	skillCommand(pi, "ps-wrap", "End-of-session harness upkeep: reflect, correct, daily update", undefined, () => WRAP_BODY);

	pi.registerCommand("ps-auto", {
		description: "Autonomous run through all pstack stages; stops before merge and deploy",
		handler: async (args, ctx) => {
			const objective = args.trim();
			if (!objective) {
				ctx.ui.notify("Usage: /ps-auto <objective>", "warning");
				return;
			}
			const entered = await ctx.sessionModes?.set({ mode: "goal", action: "enter", objective });
			const goalActive = entered?.ok === true;
			const reason = entered ? (entered.message ?? "refused") : "no interactive session modes here";
			if (!goalActive) {
				ctx.ui.notify(`pstack: goal mode not entered (${reason}); continuing without it.`, "warning");
			}
			const wake = goalActive
				? "Goal mode is active and is the OMP replacement for the playbook's Claude Code `loop`: it re-prompts you after each turn until you call goal({op:\"complete\"}). Call it only after running the exit predicate on the current state and seeing it pass."
				: `Goal mode was NOT entered (${reason}), so nothing re-prompts you between turns. Drive to the predicate within this run; if you must stop before it passes, tell me to resume with \`/loop\` or \`/goal\` and this objective.`;
			send(
				pi,
				ctx,
				[
					PREFIX,
					`Autonomous run: ${objective}`,
					"Before any other action, read skill://poteto-mode/playbooks/autonomous-run.md, skill://intent-brief and skill://show-me-your-work, then follow the playbook through plan, design, build, clean, prove, attack and ship.",
					"Write the exit condition as a checkable predicate (command + expected result) to .audit/<slug>.intent.md before the first change.",
					wake,
					"To wait on an external event (CI, a deploy, a slow job), start a bash job with async or notify, or a watcher subagent, and end your turn; its result wakes you. Never sleep or poll.",
					"Stop only before an irreversible step (merge, deploy) and wait for my go-ahead there.",
				].join("\n"),
			);
		},
	});

	pi.on<BeforeStartEvent>("before_agent_start", async (event, ctx) => {
		try {
			if (mode() === "off" || !isMain(ctx)) return undefined;
			const state = stateOf(ctx);
			if (!state.inTurn) {
				state.base = await snapshot(pi, ctx.cwd);
				state.inTurn = true;
			}
			if (event.systemPrompt.some(section => section.includes(MARKER))) return undefined;
			return { systemPrompt: [...event.systemPrompt, AUTOPILOT_SECTION] };
		} catch {
			return undefined;
		}
	});

	pi.on<ToolCallEvent>("tool_call", async (event, ctx) => {
		try {
			if (mode() === "off" || !isMain(ctx)) return undefined;
			const input = event.input ?? {};
			if (event.toolName === "read") {
				const match = SKILL_READ.exec(typeof input.path === "string" ? input.path : "");
				if (!match) return undefined;
				const state = stateOf(ctx);
				if (match[2] === "reflect") {
					state.reflectRead = true;
				} else {
					state.cleanedFp = (await snapshot(pi, ctx.cwd))?.fp;
					state.cleanedOnce = true;
				}
				return undefined;
			}
			if (event.toolName !== "bash" || typeof input.command !== "string") return undefined;
			const command = input.command;
			if (/\bgh\s+pr\s+merge\b/.test(command) && !/--match-head-commit\b/.test(command)) {
				return { block: true, reason: MERGE_BLOCK };
			}
			if (/\bgh\s+pr\s+create\b/.test(command)) {
				const state = stateOf(ctx);
				const bodyFromFile = /(--body-file|\s-F)\s/.test(command);
				const malformed = /--draft\b/.test(command) || (!bodyFromFile && !/##\s*Why/.test(command));
				if (malformed && !state.prFormatBlocked) {
					state.prFormatBlocked = true;
					return { block: true, reason: PR_FORMAT };
				}
				return undefined;
			}
			if (/\bgit\s+commit\b/.test(command)) {
				const state = stateOf(ctx);
				const now = await snapshot(pi, ctx.cwd);
				if (now && state.base && changedCode(state.base.files, now.files).length > 0 && state.cleanedFp !== now.fp) {
					if (mode() === "enforce" && !state.commitBlocked.has(now.fp)) {
						state.commitBlocked.add(now.fp);
						return { block: true, reason: COMMIT_BLOCK };
					}
					return { additionalContext: COMMIT_NUDGE };
				}
			}
			return undefined;
		} catch {
			return undefined;
		}
	});

	pi.on<unknown>("session_stop", async (_event, ctx) => {
		try {
			if (mode() === "off" || !isMain(ctx)) return undefined;
			const state = stateOf(ctx);
			const now = await snapshot(pi, ctx.cwd);
			const base = state.base;
			const changed = !now || !base
				? []
				: [...changedCode(base.files, now.files), ...(await committedCode(pi, ctx.cwd, base, now))];
			const unique = [...new Set(changed)].sort();
			if (!now || unique.length === 0) {
				state.inTurn = false;
				return undefined;
			}
			state.changed = true;
			if (state.cleanedFp === now.fp || state.nudged.has(now.fp)) {
				state.inTurn = false;
				return undefined;
			}
			state.nudged.add(now.fp);
			return { continue: true, additionalContext: nudge(unique, state.cleanedOnce) };
		} catch {
			return undefined;
		}
	});

	pi.on<unknown>("session_start", (_event, ctx) => {
		try {
			if (mode() === "off" || !isMain(ctx) || ctx.mode !== "tui") return undefined;
			const pending = auditFiles(ctx.cwd);
			if (pending.length > 0) {
				ctx.ui.notify(
					`pstack: ${pending.length} audit file(s) in .audit/ from an earlier session. Run /ps-pickup to resume.`,
					"info",
				);
			}
		} catch {
			return undefined;
		}
		return undefined;
	});

	pi.on<ShutdownEvent>("session_before_shutdown", async (event, ctx) => {
		try {
			if (mode() === "off" || !isMain(ctx) || ctx.mode !== "tui") return undefined;
			const state = stateOf(ctx);
			if (!state.changed || state.reflectRead || state.shutdownAsked) return undefined;
			state.shutdownAsked = true;
			const ok = await ctx.ui.confirm("pstack", "Rodar /ps-wrap (reflect + correct) antes de sair?");
			if (!ok || event.signal?.aborted) return undefined;
			send(pi, ctx, `${PREFIX}\n${WRAP_BODY}`);
			return { cancel: true };
		} catch {
			return undefined;
		}
	});

	pi.on<unknown>("session_shutdown", (_event, ctx) => {
		try {
			sessions.delete(ctx.sessionManager.getSessionId());
		} catch {
			return undefined;
		}
		return undefined;
	});
}
