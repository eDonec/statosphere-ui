import { gray, green } from "../colours.ts";
import { logAboveSpinner } from "../spinner.ts";
import { getGitHubAuthNoticeFromContext } from "./context.ts";
import { type GitHubAuthMode, getEnvGitHubToken } from "./github-cli.ts";
import type { GitHubSource } from "./github-ref.ts";

export type GitHubSourceAuthState = {
  decision?: Promise<GitHubAuthMode>;
  anonymousLock: boolean;
  originalError?: unknown;
};

const coordinators = new WeakMap<object, Map<string, GitHubSourceAuthState>>();

const notifiedModes = new Set<GitHubAuthMode>();

export function resetGitHubAuthNotices() {
  notifiedModes.clear();
}

export function getGitHubAuthState(anchor: object, source: GitHubSource) {
  let sources = coordinators.get(anchor);
  if (!sources) {
    sources = new Map();
    coordinators.set(anchor, sources);
  }

  const key = normalizeGitHubSourceKey(source);
  let state = sources.get(key);
  if (!state) {
    state = { anonymousLock: false };
    sources.set(key, state);
  }

  return state;
}

export function selectGitHubAuthMode(state: GitHubSourceAuthState, _source: GitHubSource, originalError: unknown) {
  if (!state.decision) {
    state.originalError = originalError;
    state.decision = decideAndNotify().catch((error) => {
      state.decision = undefined;
      throw error;
    });
  }

  return state.decision;
}

async function decideAndNotify() {
  const mode: GitHubAuthMode = getEnvGitHubToken() ? "token" : "gh";

  if (notifiedModes.has(mode)) {
    return mode;
  }

  const notice = `Using ${mode === "token" ? "GH_TOKEN" : "gh"} credentials.`;
  const onNotice = getGitHubAuthNoticeFromContext();
  if (onNotice) {
    await onNotice(notice);
  } else {
    logAboveSpinner(`${green("✔")} ${gray(notice)}`);
  }
  notifiedModes.add(mode);

  return mode;
}

function normalizeGitHubSourceKey(source: GitHubSource) {
  return `${source.owner.toLowerCase()}/${source.repo.toLowerCase()}#${source.ref ?? "HEAD"}`;
}
