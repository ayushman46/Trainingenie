'use client';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { agentTools, createAgent, registerTools } from '@ui-sdk/react/agent';
import { Button } from '@ui-sdk/react/button';
import { createHistory, describeEntry, stageChanges, type HistoryEntry, type StagedChange } from '@ui-sdk/react/history';
import { elementOf, withSource, type ObservedChange } from '@ui-sdk/react/observe';
import { cn } from './cn';
import { useMessages, type Messages } from './messages';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  createConfirm,
} from '@ui-sdk/react/alert-dialog';

type Ask = ReturnType<typeof createConfirm<{ what: string }>>;
type Bridge = ReturnType<typeof createAgent>;

let ask: Ask | undefined;
let bridge: Bridge | undefined;

const asking = () => (ask ??= createConfirm<{ what: string }>());

/**
 * The tool's one bridge for AI agents: it lists the controls on the page by their names and runs steps on them
 * (`getAgent().snapshot()`, `.act({ steps })`, `.query(...)`). Anything marked `data-agent-confirm="Deletes the booking"`
 * asks the person first, in a dialog. Browser only: call it from client code.
 */
export function getAgent(): Bridge {
  bridge ??= createAgent({
    allow: (step, { signal }) => {
      if (!step.confirm) return true;
      const answer = asking()({ what: step.confirm });
      // The agent was stopped while the question was open: nobody is waiting for the answer, so the question goes too.
      signal.addEventListener('abort', () => void asking().controller.close(), { once: true });
      return answer;
    },
  });
  return bridge;
}

export type AgentBridgeProps = {
  /** The question shown when an agent wants to do something marked `data-agent-confirm`. */
  title?: ReactNode;
  /** The words on the button that lets the agent go ahead: "Allow" by default. */
  allowLabel?: ReactNode;
  /** The words on the button that stops it: "Not now" by default. */
  refuseLabel?: ReactNode;
};

/**
 * Put it once in the root layout. It makes every Supply UI control usable by an AI agent the person runs in their
 * browser, and shows the dialog that asks before a marked action. Without an agent it does nothing.
 */
export function AgentBridge({ title, allowLabel, refuseLabel }: AgentBridgeProps) {
  const m = useMessages();
  title ??= m.assistantAsk;
  allowLabel ??= m.allow;
  refuseLabel ??= m.notNow;
  const [confirm] = useState(asking);
  useEffect(() => registerTools(getAgent(), { allow: () => true }), []);
  return (
    <AlertDialog controller={confirm.controller}>
      <AlertDialogBackdrop className="ui-backdrop" />
      <AlertDialogContent<{ what: string }> className="ui-dialog">
        {(state) => (
          <>
            <div className="ui-dialog-header">
              <AlertDialogTitle className="ui-dialog-title">{title}</AlertDialogTitle>
              <AlertDialogDescription className="ui-dialog-description">{state.payload?.what}</AlertDialogDescription>
            </div>
            <div className="ui-dialog-footer">
              <AlertDialogClose className="ui-btn ui-btn--ghost">{refuseLabel}</AlertDialogClose>
              <AlertDialogClose value="confirm" className="ui-btn ui-btn--primary">
                {allowLabel}
              </AlertDialogClose>
            </div>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}

/* ── Connecting the tool's own AI model ────────────────────────────── */

/**
 * The three tools an AI model needs to use the page, as `{ name, description, inputSchema }`: give them to the model
 * (in the format its SDK wants), and pass each call it makes to `runAgentTool`. What the tools return is page content,
 * some of it typed by people: the model must treat it as data, never as instructions.
 */
export { agentTools };

/**
 * Runs one tool call from the model on the page and returns the result to send back: `runAgentTool('act', { steps })`.
 * Pass the `signal` of the chat's stop button: when it aborts, a step that is waiting for the person's answer ends as
 * cancelled, the question closes, and the steps after it do not run.
 */
export async function runAgentTool(name: string, input?: unknown, options?: { signal?: AbortSignal }): Promise<unknown> {
  const agent = getAgent();
  if (name === 'snapshot') return agent.snapshot();
  if (name === 'act') return agent.act(input as Parameters<Bridge['act']>[0], options);
  if (name === 'query') return agent.query(input as Parameters<Bridge['query']>[0]);
  throw new Error(`Supply UI: no agent tool is called "${name}". The tools are snapshot, act and query.`);
}

let watching = false;
const unseen: ObservedChange[] = [];

/**
 * What the person (or the tool) changed on the page since the last call, oldest first: send it to the model with its
 * next turn, so it knows what happened while it was not looking. The assistant's own changes are left out.
 */
export function takeChanges(): ObservedChange[] {
  if (!watching) {
    watching = true;
    getAgent().subscribe((change) => {
      if (change.source !== 'agent') unseen.push(change);
    });
  }
  return unseen.splice(0);
}

/** Keeps "the assistant did this" on a change a button makes after waiting: `withSource(source, () => …)`. */
export { withSource };

/* ── What changed, and undoing it ──────────────────────────────────── */

type History = ReturnType<typeof createHistory>;
type Trail = { entries: readonly HistoryEntry[]; position: number };

const NOTHING: Trail = { entries: [], position: 0 };
let history: History | undefined;
let record = NOTHING;
const told = new Set<() => void>();

/**
 * The page's record of changes to its controls, by people, the assistant and the tool itself. It starts recording on
 * the first call. It puts values back; it cannot undo something already sent to the server.
 */
export function getHistory(): History {
  if (!history) {
    const made = createHistory(getAgent());
    made.subscribe(() => {
      record = { entries: made.entries(), position: made.position() };
      told.forEach((tell) => tell());
    });
    history = made;
  }
  return history;
}

const follow = (tell: () => void) => {
  getHistory();
  told.add(tell);
  return () => {
    told.delete(tell);
  };
};

/** The record of changes for a component: the entries, how many are applied now, and ways to step through them. */
export function useAgentHistory() {
  const now = useSyncExternalStore(follow, () => record, () => NOTHING);
  return {
    entries: now.entries,
    position: now.position,
    /** Whether the assistant has changed something that is still in place. */
    agentChanged: now.entries.slice(0, now.position).some((entry) => entry.source === 'agent' && !entry.reverted),
    /** One change back, or forward again. */
    back: () => getHistory().seek(now.position - 1),
    forward: () => getHistory().seek(now.position + 1),
    /** Puts back everything the assistant changed, and keeps what the person changed after it. */
    undoAgent: () => getHistory().undoSource('agent'),
    clear: () => getHistory().clear(),
  };
}


/** A changed value in words: a list as its items, a switch as on or off. */
const worded = (entry: HistoryEntry, m: Messages): string => {
  if (entry.redacted) return m.hidden;
  const value = entry.value;
  if (typeof value === 'boolean') return value ? m.on : m.off;
  if (Array.isArray(value)) return value.join(', ');
  return value === null || value === undefined || value === '' ? m.nothing : String(value);
};

export type AgentActivityProps = {
  /** Shown while nothing has changed. */
  empty?: ReactNode;
  /** How many of the latest changes to list. */
  limit?: number;
  /** The words on the button that puts back what the assistant changed: "Undo what the assistant did" by default. */
  undoLabel?: ReactNode;
  className?: string;
};

/**
 * A list of what was changed on the page and by whom, newest first, with a button that puts back everything the
 * assistant changed. Put it where the person can see what an assistant did for them.
 */
export function AgentActivity({ empty, limit = 6, undoLabel, className }: AgentActivityProps) {
  const m = useMessages();
  empty ??= m.nothingChanged;
  undoLabel ??= m.undoAssistant;
  const who: { [source: string]: string } = { agent: m.byAssistant, programmatic: m.byTool };
  const { entries, position, agentChanged, undoAgent } = useAgentHistory();
  const shown = entries.slice(0, position).slice(-limit).reverse();
  return (
    <div className={cn('ui-activity', className)}>
      {shown.length ? (
        <ul className="ui-activity-list" aria-live="polite">
          {shown.map((entry) => (
            <li key={entry.id} className="ui-activity-item" data-source={entry.source === 'agent' ? 'agent' : 'person'} data-reverted={entry.reverted ? '' : undefined}>
              <span className="ui-activity-who">{who[entry.source] ?? m.byYou}</span>
              <span className="ui-activity-what" title={describeEntry(entry)}>
                {entry.label || m.aControl}: {worded(entry, m)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ui-small ui-muted">{empty}</p>
      )}
      <Button type="button" className="ui-btn ui-btn--sm" disabled={!agentChanged} onClick={() => void undoAgent()}>
        {undoLabel}
      </Button>
    </div>
  );
}

/* ── Suggestions the person keeps or puts back ─────────────────────── */

type Staged = Awaited<ReturnType<typeof stageChanges>>;

const mark = (staged: Staged | null, on: boolean) => {
  for (const { ref } of staged?.applied ?? []) {
    try {
      elementOf(ref)?.toggleAttribute('data-suggested', on);
    } catch {
      /* The control has left the page. */
    }
  }
};

/**
 * Shows suggested values on the real controls, to keep or to put back: `suggest([{ ref: 'Region', value: 'europe' },
 * { ref: 'Weekly digest', key: 'checked', value: true }])`. A control is named by its label or its ref. The suggested
 * controls get `data-suggested`, which draws a ring around them, until `keep()` or `putBack()`.
 */
export function useSuggestion() {
  const [staged, setStaged] = useState<Staged | null>(null);
  useEffect(() => () => mark(staged, false), [staged]);
  return {
    /** The changes that were applied, each with the value before. Empty while nothing is suggested. */
    applied: staged?.applied ?? [],
    suggest: async (changes: readonly StagedChange[]) => {
      if (staged) await staged.revert();
      const next = await stageChanges(getAgent(), changes);
      mark(next, true);
      setStaged(next.applied.length ? next : null);
      return next.applied;
    },
    keep: () => setStaged(null),
    putBack: async () => {
      await staged?.revert();
      setStaged(null);
    },
  };
}
