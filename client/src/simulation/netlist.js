// ============================================================
// RoboLearn simulation - netlist
// Turns the student's actual wires into electrical nets.
// ============================================================
import { UnionFind, nodeKey } from '../engine/circuitEngine.js';

/**
 * @param {Array}  components  placed components
 * @param {Array}  wires       student wires
 * @param {object} library     componentLibrary
 * @param {Set}    closedSwitches ids of toggle switches that are ON
 */
export function buildNetlist(components, wires, library, closedSwitches = new Set()) {
  const uf = new UnionFind();
  const pinOk = (e) =>
    components.some((c) => c.id === e.componentId && library[c.type]?.pins?.some((p) => p.id === e.pinId));

  // GND, GND2 ... of one board are one node
  components.forEach((c) => {
    const g = (library[c.type]?.pins || []).filter((p) => /^GND\d*$/.test(p.id));
    g.forEach((p) => uf.union(nodeKey(c.id, g[0].id), nodeKey(c.id, p.id)));
  });

  wires
    .filter((w) => pinOk(w.from) && pinOk(w.to))
    .forEach((w) => uf.union(nodeKey(w.from.componentId, w.from.pinId), nodeKey(w.to.componentId, w.to.pinId)));

  // a closed toggle switch conducts between its two pins
  components
    .filter((c) => c.type === 'toggle-switch' && closedSwitches.has(c.id))
    .forEach((c) => uf.union(nodeKey(c.id, 'PIN1'), nodeKey(c.id, 'PIN2')));

  const members = new Map();
  components.forEach((c) =>
    (library[c.type]?.pins || []).forEach((p) => {
      const root = uf.find(nodeKey(c.id, p.id));
      if (!members.has(root)) members.set(root, []);
      members.get(root).push({ componentId: c.id, pinId: p.id, type: c.type });
    })
  );

  const net = (componentId, pinId) => uf.find(nodeKey(componentId, pinId));
  return {
    net,
    membersOf: (componentId, pinId) => members.get(net(componentId, pinId)) || [],
    connected: (a, b) => net(a.componentId, a.pinId) === net(b.componentId, b.pinId),
  };
}
