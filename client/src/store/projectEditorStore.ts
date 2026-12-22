import { create } from 'zustand';
import {
  INSTANCE_KEY_RE,
  type ConfigIssue,
  type ExpectedConnection,
} from '@robolearn/circuit-core';
import { ApiError, api, errorText, post, put } from '../lib/api';
import { suggestInstanceKey, toConfig } from '../lib/circuit';
import type { AdminProject, ComponentRecord } from '../lib/types';
 
interface EditorState {
  project: AdminProject | null;
  library: ComponentRecord[];
  dirty: boolean;
  saving: boolean;
  error: string;
  notice: string;
  issues: ConfigIssue[];
  load: (id: string) => Promise<void>;
  loadLibrary: () => Promise<void>;
  patch: (p: Partial<AdminProject>) => void;
  addComponent: (c: ComponentRecord) => void;
  removeComponent: (key: string) => void;
  renameInstance: (oldKey: string, newKey: string) => string | null;
  addConnection: (from: string, to: string) => string | null;
  updateConnection: (id: string, p: Partial<ExpectedConnection>) => void;
  removeConnection: (id: string) => void;
  save: () => Promise<boolean>;
  validate: () => Promise<void>;
  publish: () => Promise<boolean>;
  unpublish: () => Promise<void>;
}
 
/** The exact shape the server's practicalInputSchema expects. */
export function toInput(p: AdminProject) {
  return {
    title: p.title,
    description: p.description,
    referenceImage: p.referenceImage,
    components: p.components.map((c) => ({
      instanceKey: c.instanceKey,
      componentId: c.component._id,
      label: c.label,
    })),
    expectedConnections: p.expectedConnections.map((c) => ({
      id: c.id,
      from: c.from,
      to: c.to,
      hint: c.hint,
      net: c.net,
      allowBranches: c.allowBranches ?? true,
    })),
    rules: p.rules,
    programmingLanguage: p.programmingLanguage,
    starterCode: p.starterCode,
    solutionCode: p.solutionCode,
    requiredLibraries: p.requiredLibraries,
    compilationSettings: p.compilationSettings,
    expectedOutput: p.expectedOutput,
    simulationConfiguration: p.simulationConfiguration,
  };
}
 
const swapKey = (ref: string, from: string, to: string) =>
  ref.startsWith(from + '.') ? to + ref.slice(from.length) : ref;
 
export const useProjectEditor = create<EditorState>((set, get) => ({
  project: null,
  library: [],
  dirty: false,
  saving: false,
  error: '',
  notice: '',
  issues: [],
 
  load: async (id) => {
    set({ project: null, error: '', issues: [], dirty: false });
    try {
      const { practical } = await api<{ practical: AdminProject }>(`/practicals/${id}`);
      set({ project: practical });
    } catch (e) {
      set({ error: errorText(e) });
    }
  },
  loadLibrary: async () => {
    const { components } = await api<{ components: ComponentRecord[] }>('/components');
    set({ library: components });
  },
  patch: (p) => set((s) => (s.project ? { project: { ...s.project, ...p }, dirty: true } : s)),
 
  addComponent: (c) => {
    const { project } = get();
    if (!project) return;
    const key = suggestInstanceKey(
      c.name,
      project.components.map((x) => x.instanceKey),
    );
    const isBoard = c.category.toLowerCase() === 'board';
    const settings = { ...project.compilationSettings };
    if (isBoard && !settings.boardInstanceKey) settings.boardInstanceKey = key; // the board is just a component
    get().patch({
      components: [...project.components, { instanceKey: key, component: c }],
      compilationSettings: settings,
    });
  },
  removeComponent: (key) => {
    const { project } = get();
    if (!project) return;
    const settings = { ...project.compilationSettings };
    if (settings.boardInstanceKey === key) settings.boardInstanceKey = '';
    get().patch({
      components: project.components.filter((c) => c.instanceKey !== key),
      expectedConnections: project.expectedConnections.filter(
        (c) => !c.from.startsWith(key + '.') && !c.to.startsWith(key + '.'),
      ),
      compilationSettings: settings,
    });
  },
  renameInstance: (oldKey, newKey) => {
    const { project } = get();
    if (!project || oldKey === newKey) return null;
    if (!INSTANCE_KEY_RE.test(newKey))
      return 'Start with a lowercase letter; use letters, digits and _ only.';
    if (project.components.some((c) => c.instanceKey === newKey))
      return 'That key is already used.';
    const settings = { ...project.compilationSettings };
    if (settings.boardInstanceKey === oldKey) settings.boardInstanceKey = newKey;
    get().patch({
      components: project.components.map((c) =>
        c.instanceKey === oldKey ? { ...c, instanceKey: newKey } : c,
      ),
      expectedConnections: project.expectedConnections.map((c) => ({
        ...c,
        from: swapKey(c.from, oldKey, newKey),
        to: swapKey(c.to, oldKey, newKey),
      })),
      compilationSettings: settings,
      expectedOutput: {
        ...project.expectedOutput,
        behaviours: project.expectedOutput.behaviours.map((b) =>
          b.componentKey === oldKey ? { ...b, componentKey: newKey } : b,
        ),
      },
    });
    return null;
  },
 
  addConnection: (from, to) => {
    const { project } = get();
    if (!project) return null;
    if (from === to) return 'Pick two different pins.';
    if (from.split('.')[0] === to.split('.')[0]) return 'Pick pins on two different components.';
    if (
      project.expectedConnections.some(
        (c) => (c.from === from && c.to === to) || (c.from === to && c.to === from),
      )
    )
      return 'That connection already exists.';
    const n =
      project.expectedConnections
        .map((c) => Number(c.id.replace(/\D/g, '')) || 0)
        .reduce((a, b) => Math.max(a, b), 0) + 1;
    get().patch({
      expectedConnections: [
        ...project.expectedConnections,
        { id: `c${n}`, from, to, hint: '', net: `NET${n}`, allowBranches: true },
      ],
    });
    return null;
  },
  updateConnection: (id, p) => {
    const { project } = get();
    if (project)
      get().patch({
        expectedConnections: project.expectedConnections.map((c) =>
          c.id === id ? { ...c, ...p } : c,
        ),
      });
  },
  removeConnection: (id) => {
    const { project } = get();
    if (project)
      get().patch({ expectedConnections: project.expectedConnections.filter((c) => c.id !== id) });
  },
 
  save: async () => {
    const { project } = get();
    if (!project) return false;
    set({ saving: true, error: '' });
    try {
      const r = await put<{ practical: AdminProject; issues: ConfigIssue[] }>(
        `/practicals/${project._id}`,
        toInput(project),
      );
      set({ project: r.practical, issues: r.issues, dirty: false, saving: false });
      return true;
    } catch (e) {
      set({ saving: false, error: errorText(e) });
      return false;
    }
  },
  validate: async () => {
    if (get().dirty && !(await get().save())) return;
    const { project } = get();
    if (!project) return;
    try {
      const r = await post<{ valid: boolean; issues: ConfigIssue[] }>(
        `/practicals/${project._id}/validate-config`,
      );
      set({ issues: r.issues, notice: r.valid ? 'No errors found.' : '' });
    } catch (e) {
      set({ error: errorText(e) });
    }
  },
  publish: async () => {
    if (get().dirty && !(await get().save())) return false;
    const { project } = get();
    if (!project) return false;
    try {
      await post(`/practicals/${project._id}/publish`);
      set({
        project: { ...project, status: 'published' },
        notice: 'Published. Students can now open this project.',
        error: '',
      });
      return true;
    } catch (e) {
      const issues =
        e instanceof ApiError ? ((e.body?.issues as ConfigIssue[] | undefined) ?? []) : [];
      set({ error: errorText(e), issues });
      return false;
    }
  },
  unpublish: async () => {
    const { project } = get();
    if (!project) return;
    await post(`/practicals/${project._id}/unpublish`);
    set({ project: { ...project, status: 'draft' }, notice: 'Moved back to draft.' });
  },
}));
 
export { toConfig };
