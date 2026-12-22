// ============================================================
// RoboLearn - Smart Connection Assistant (offline, rule based)
// Builds guided steps, 4-level hints and context-aware help from
// the same verified configuration used by the validator.
// No external AI service is involved.
// ============================================================

import { pinRole } from './pinRoles.js';

const COLOR_NAMES = {
  red: 'red', black: 'black', blue: 'blue', green: 'green',
  yellow: 'yellow', purple: 'purple', white: 'white', orange: 'orange',
};

/** Power first, then ground, then signals. Order inside a group is preserved. */
export function orderSteps(requirements) {
  const group = (r) => (r.kind === 'power' ? 0 : r.kind === 'ground' ? 1 : 2);
  return requirements
    .map((r, i) => ({ r, i }))
    .sort((a, b) => group(a.r) - group(b.r) || a.i - b.i)
    .map(({ r }) => r);
}

/** Index of the first step that is not yet correct (or the last step). */
export function firstOpenStep(steps) {
  const i = steps.findIndex((s) => s.status !== 'correct');
  return i === -1 ? Math.max(steps.length - 1, 0) : i;
}

/** Plain-language description of one connection. */
export function describeStep(step, labeler) {
  const { from, to, wireColor } = step.req;
  const fromName = labeler.component(from.componentId);
  const toName = labeler.component(to.componentId);
  const color = COLOR_NAMES[wireColor] ? `${COLOR_NAMES[wireColor]} ` : '';

  return {
    title: `${fromName} ${from.pinId} \u2192 ${toName} ${to.pinId}`,
    from,
    to,
    fromName,
    toName,
    wireColor,
    why: step.req.description,
    instructions: [
      `Select the ${from.pinId} pin on the ${fromName}.`,
      `Click it, then click the ${to.pinId} pin on the ${toName} to place a ${color}wire.`,
      `Check that the wire runs from ${from.pinId} to ${to.pinId}, then press Validate.`,
    ],
    summary: `Connect ${fromName} ${from.pinId} to ${toName} ${to.pinId}.`,
  };
}

/**
 * Three progressive hints for the current connection only.
 * 1 which component to use, 2 highlight the starting pin,
 * 3 highlight both connection points with the full instruction.
 */
export function getHint(step, level, labeler) {
  const d = describeStep(step, labeler);
  const lvl = Math.min(Math.max(level, 1), 3);
  const hl = { components: [], pins: [], path: false };

  if (lvl === 1) {
    hl.components = [d.from.componentId];
    return { level: 1, text: `Use the ${d.fromName}. This connection starts on that part.`, highlight: hl };
  }
  if (lvl === 2) {
    hl.components = [d.from.componentId];
    hl.pins = [{ ...d.from, role: 'from' }];
    return { level: 2, text: `Start from the ${d.from.pinId} pin on the ${d.fromName}. It is glowing.`, highlight: hl };
  }
  hl.components = [d.from.componentId, d.to.componentId];
  hl.pins = [{ ...d.from, role: 'from' }, { ...d.to, role: 'to' }];
  hl.path = true;
  return { level: 3, text: d.summary, highlight: hl };
}

/** Highlight data for the "Show Me" button. */
export function getShowMe(step, labeler) {
  const d = describeStep(step, labeler);
  return {
    highlight: {
      components: [d.from.componentId, d.to.componentId],
      pins: [{ ...d.from, role: 'from' }, { ...d.to, role: 'to' }],
      path: true,
      wireColor: d.wireColor,
    },
    text: `${d.title}. ${d.why ? d.why + '.' : ''}`.replace('..', '.'),
  };
}

/** Message tailored to what the student has actually built. */
export function getContextHelp(report, step, labeler) {
  const d = describeStep(step, labeler);
  const { summary } = report;

  if (report.isComplete) {
    return { tone: 'success', text: 'Excellent! All required connections are correct. You can now start the simulation.' };
  }

  const shortIssue = report.issues.find((i) => i.severity === 'error' && i.code !== 'wrong-destination');
  if (shortIssue) {
    return { tone: 'error', text: shortIssue.message };
  }

  if (step.status === 'correct') {
    const left = summary.total - summary.correct;
    return {
      tone: 'success',
      text: left > 0
        ? `Correct! ${d.fromName} ${d.from.pinId} is connected to ${d.toName} ${d.to.pinId}. Press Next for the following connection.`
        : 'All required wires are in place. Fix any warnings, then run Validate.',
    };
  }

  if (step.status === 'incorrect') {
    const touching = report.issues.find(
      (i) =>
        i.code === 'wrong-destination' &&
        (i.pins || []).some(
          (p) =>
            (p.componentId === d.from.componentId && p.pinId === d.from.pinId) ||
            (p.componentId === d.to.componentId && p.pinId === d.to.pinId)
        )
    );
    const lead = touching ? `${touching.message} ` : `${d.from.pinId} is currently connected to the wrong pin. `;
    return { tone: 'error', text: `${lead}Connect ${d.fromName} ${d.from.pinId} to ${d.toName} ${d.to.pinId}.` };
  }

  // pending
  if (step.kind === 'ground' && pinRole(d.from.pinId) === 'ground') {
    return { tone: 'info', text: `Your ${d.fromName} ${d.from.pinId} is not connected. Connect it to ${d.toName} ${d.to.pinId}.` };
  }
  if (step.floating) {
    return { tone: 'info', text: `${d.summary} Input pins that are left unconnected can read random values.` };
  }
  return { tone: 'info', text: d.summary };
}
