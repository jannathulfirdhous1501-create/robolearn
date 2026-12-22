import type { CircuitConfig, ComponentDef } from '@robolearn/circuit-core';

export interface PopulatedPractical {
  components: { instanceKey: string; label?: string; component: ComponentDef | null }[];
  expectedConnections: {
    id: string;
    from: string;
    to: string;
    hint?: string;
    net?: string;
    allowBranches?: boolean;
  }[];
  rules?: { allowBranching?: boolean };
}

/** Build the shared circuit-core config from a practical whose components were populated. */
export function toCircuitConfig(p: PopulatedPractical): CircuitConfig {
  return {
    rules: { allowBranching: p.rules?.allowBranching ?? true },
    components: p.components
      .filter((c): c is { instanceKey: string; component: ComponentDef } => !!c.component)
      .map((c) => ({ instanceKey: c.instanceKey, component: c.component })),
    connections: p.expectedConnections.map((c) => ({
      id: c.id,
      from: c.from,
      to: c.to,
      hint: c.hint ?? '',
      net: c.net ?? '',
      allowBranches: c.allowBranches,
    })),
  };
}
