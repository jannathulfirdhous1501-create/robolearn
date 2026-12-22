export const PIN_TYPES = [
  'digital',
  'analog',
  'pwm',
  'power',
  'ground',
  'input',
  'output',
  'bidirectional',
  'passive',
] as const;
export type PinType = (typeof PIN_TYPES)[number];

export interface PinDef {
  /** Local pin id inside the component, e.g. "D13" or "Anode". Never contains a dot. */
  id: string;
  name: string;
  type: PinType;
  /** Pixel position on the component image. */
  x: number;
  y: number;
  side?: 'top' | 'right' | 'bottom' | 'left';
  electrical?: { voltage?: number; maxCurrentMa?: number };
}

export interface ComponentElectrical {
  nominalVoltage?: number;
  maxCurrentMa?: number;
  polarized?: boolean;
  /** Groups of local pin ids that are shorted inside the part (breadboard strips, switches wired closed). */
  internalNets?: string[][];
}

export interface ComponentDef {
  name: string;
  category: string;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  pins: PinDef[];
  electrical?: ComponentElectrical;
}

/** A component placed in a practical. The board (Arduino UNO, ESP32...) is just another instance. */
export interface PracticalComponent {
  /** Unique key inside the practical, used in pin references: "uno", "led1". */
  instanceKey: string;
  component: ComponentDef;
}

export interface ExpectedConnection {
  id: string;
  /** Full pin reference: "<instanceKey>.<pinId>", e.g. "uno.D13". */
  from: string;
  to: string;
  hint: string;
  /** Electrical net label. Connections sharing a label belong to one net. */
  net: string;
  allowBranches?: boolean;
}

export interface ConnectionRules {
  /** Accept extra wires between pins that belong to the same expected net (branches, breadboard routing). */
  allowBranching: boolean;
}

export interface CircuitConfig {
  components: PracticalComponent[];
  connections: ExpectedConnection[];
  rules: ConnectionRules;
}

export interface Wire {
  from: string;
  to: string;
}

export type RejectionCode =
  | 'UNKNOWN_PIN'
  | 'COMPONENT_NOT_PLACED'
  | 'SAME_PIN'
  | 'SAME_COMPONENT'
  | 'DUPLICATE'
  | 'ALREADY_CONNECTED'
  | 'WRONG_CONNECTION';

export type ConnectionResult =
  | { ok: true; kind: 'exact' | 'net-equivalent'; connectionId?: string; message: string }
  | { ok: false; code: RejectionCode; message: string };

export interface ProgressSummary {
  satisfied: string[];
  total: number;
  complete: boolean;
}

export type HintResult =
  | { kind: 'connection'; connectionId: string; from: string; to: string; hint: string }
  | { kind: 'place-components'; missing: string[] }
  | { kind: 'complete' };

export interface ConfigIssue {
  level: 'error' | 'warning';
  code: string;
  message: string;
  connectionId?: string;
}
