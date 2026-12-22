import type { ComponentDef, ConfigIssue, ExpectedConnection } from '@robolearn/circuit-core';
 
export interface ComponentRecord extends ComponentDef {
  _id: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
}
 
export interface ProjectComponent {
  instanceKey: string;
  label?: string;
  component: ComponentRecord;
}
 
export interface ReferenceImage {
  url: string;
  mimeType: 'image/png' | 'image/jpeg' | 'image/svg+xml' | 'application/pdf';
  originalName: string;
}
 
export interface ExpectedOutput {
  description: string;
  behaviours: { componentKey: string; description: string }[];
  serialOutput: string;
  completionConditions: { type: 'all-connections' | 'code-compiles'; description?: string }[];
}
 
export interface CompilationSettings {
  fqbn: string;
  extraFlags: string[];
  boardInstanceKey: string;
}
 
/** What an admin sees and edits. */
export interface AdminProject {
  _id: string;
  title: string;
  description: string;
  referenceImage: ReferenceImage | null;
  components: ProjectComponent[];
  expectedConnections: ExpectedConnection[];
  rules: { allowBranching: boolean };
  programmingLanguage: 'arduino-cpp' | 'micropython';
  starterCode: string;
  solutionCode: string;
  requiredLibraries: string[];
  compilationSettings: CompilationSettings;
  expectedOutput: ExpectedOutput;
  simulationConfiguration: {
    engine: 'none' | 'basic' | 'avr8js';
    options: Record<string, unknown>;
  };
  status: 'draft' | 'published';
}
 
/** What a student receives. No expected connections and no solution code. */
export interface StudentProject {
  _id: string;
  title: string;
  description: string;
  referenceImage: ReferenceImage | null;
  components: ProjectComponent[];
  programmingLanguage: 'arduino-cpp' | 'micropython';
  starterCode: string;
  requiredLibraries: string[];
  compilationSettings: CompilationSettings;
  expectedOutput: ExpectedOutput;
  simulationConfiguration: AdminProject['simulationConfiguration'];
  connectionCount: number;
  status: 'draft' | 'published';
}
 
export interface ProjectSummary {
  _id: string;
  title: string;
  description: string;
  referenceImage: ReferenceImage | null;
  status: 'draft' | 'published';
  updatedAt: string;
}
 
export interface ProgressRecord {
  placedComponents: { instanceKey: string; x: number; y: number }[];
  correctConnections: { from: string; to: string }[];
  wrongAttempts: number;
  hintsUsed: number;
  code: string;
  compilationStatus: 'not-compiled' | 'success' | 'failed';
  completionStatus: 'not-started' | 'in-progress' | 'completed';
}
 
export type { ConfigIssue };
