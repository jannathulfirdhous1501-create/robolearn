import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  ArrowRight,
  ArrowLeft,
  Info,
  CheckCircle,
  Network,
  Image as ImageIcon,
  Cpu,
} from 'lucide-react';
import ProgressTracker from '../components/ProgressTracker/ProgressTracker';
import SectionHeading from '../components/ui/SectionHeading';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { projects, getProjectBySlug } from '../data/projects';
import { getCircuitBySlug, componentLibrary } from '../data/circuitData';
import { useProject as useLiveProject } from '../lib/projects';

export default function CircuitDiagram() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { project: liveProject } = useLiveProject(slug);
  const fallbackProject = getProjectBySlug(slug) || projects[0];
  const project = liveProject ? { ...fallbackProject, ...liveProject, title: liveProject.title || fallbackProject?.title } : fallbackProject;
  const circuitConfig = getCircuitBySlug(project?.slug || slug);

  const [viewMode, setViewMode] = useState('interactive'); // 'interactive' | 'reference'
  const [zoomLevel, setZoomLevel] = useState(1);
  const [selectedWire, setSelectedWire] = useState(null);

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <p className="text-white">Project not found.</p>
        <Link to="/projects" className="text-cyan-400 mt-2">Back to Projects</Link>
      </div>
    );
  }

  const initialComps = circuitConfig?.initialComponents || [];
  const connections = circuitConfig?.requiredConnections || [];
  // Only use a project-specific image when one exists; otherwise the generated schematic is the reference.
  const referenceImage = liveProject?.referenceImage?.url || liveProject?.image || circuitConfig?.referenceDiagram || null;

  return (
    <div className="min-h-screen bg-electric-dark py-8 px-4 max-w-7xl mx-auto">
      {/* Progress Tracker (Stage 3) */}
      <ProgressTracker currentStep={3} projectSlug={project.slug} />

      <div className="mt-8">
        <SectionHeading
          title="ELECTRICAL CIRCUIT SCHEMATIC"
          subtitle={`Technical schematic blueprint for ${project.title}. Inspect pin mappings, 2D component layouts, and conductor routings.`}
        />
      </div>

      {/* View Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 mt-6 mb-4">
        <div className="flex items-center gap-2 p-1.5 rounded-xl bg-electric-navy/80 border border-white/10">
          <button
            onClick={() => setViewMode('interactive')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'interactive'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-neon-cyan'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Cpu size={15} />
            <span>Interactive 2D Schematic</span>
          </button>

          {referenceImage && (<button
            onClick={() => setViewMode('reference')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'reference'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-neon-cyan'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <ImageIcon size={15} />
            <span>Reference Circuit Blueprint</span>
          </button>)}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-cyan-300 bg-cyan-950/50 border border-cyan-800/40 px-3 py-1.5 rounded-lg">
            Project: <strong className="text-white">{project.title}</strong>
          </span>
        </div>
      </div>

      {/* Main Diagram Area & Connection Explanations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 my-4">
        {/* Schematic Canvas (2 cols) */}
        <div className="lg:col-span-2 bg-electric-navy/70 border border-white/10 rounded-2xl p-4 flex flex-col relative overflow-hidden shadow-glass min-h-[520px]">
          {/* Controls Overlay */}
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
              <Network size={16} />
              <span>
                {viewMode === 'interactive'
                  ? `Interactive 2D Viewer â€¢ ${connections.length} Conductors â€¢ ${initialComps.length} Components`
                  : 'High-Resolution Reference Circuit Diagram'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setZoomLevel((z) => Math.max(0.6, z - 0.2))}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition-colors"
                title="Zoom Out"
              >
                <ZoomOut size={16} />
              </button>
              <button
                onClick={() => setZoomLevel(1)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition-colors"
                title="Reset Zoom"
              >
                <Maximize2 size={16} />
              </button>
              <button
                onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.2))}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 transition-colors"
                title="Zoom In"
              >
                <ZoomIn size={16} />
              </button>
            </div>
          </div>

          {/* Schematic Content */}
          <div className="flex-1 overflow-auto rounded-xl bg-black/60 border border-white/5 flex items-center justify-center p-4 min-h-[460px]">
            {viewMode === 'reference' && referenceImage ? (
              <div
                className="w-full flex items-center justify-center transition-transform duration-300"
                style={{ transform: `scale(${zoomLevel})` }}
              >
                <img
                  src={referenceImage}
                  alt={`${project.title} Reference Circuit Diagram`}
                  className="max-h-[520px] w-auto object-contain rounded-lg shadow-2xl border border-white/10 bg-white"
                />
              </div>
            ) : (
              <svg
                viewBox="0 0 900 600"
                className="w-full h-auto transition-transform duration-300 origin-center"
                style={{ transform: `scale(${zoomLevel})` }}
              >
                <defs>
                  <pattern id="diag-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1E293B" strokeWidth="0.5" />
                  </pattern>
                </defs>

                <rect width="900" height="600" fill="url(#diag-grid)" />

                {/* Schematic Wires */}
                {connections.map((conn, idx) => {
                  const comp1 = initialComps.find((c) => c.id === conn.from.componentId);
                  const comp2 = initialComps.find((c) => c.id === conn.to.componentId);
                  if (!comp1 || !comp2) return null;

                  const def1 = componentLibrary[comp1.type];
                  const def2 = componentLibrary[comp2.type];
                  const pin1 = def1?.pins?.find((p) => p.id === conn.from.pinId);
                  const pin2 = def2?.pins?.find((p) => p.id === conn.to.pinId);

                  const x1 = comp1.x + (pin1?.x || (def1?.width || 80) / 2);
                  const y1 = comp1.y + (pin1?.y || (def1?.height || 60) / 2);
                  const x2 = comp2.x + (pin2?.x || (def2?.width || 80) / 2);
                  const y2 = comp2.y + (pin2?.y || (def2?.height || 60) / 2);

                  const isSelected = selectedWire === idx;
                  const strokeColor =
                    conn.wireColor === 'red'
                      ? '#EF4444'
                      : conn.wireColor === 'black'
                      ? '#4B5563'
                      : conn.wireColor === 'green'
                      ? '#10B981'
                      : conn.wireColor === 'yellow'
                      ? '#F59E0B'
                      : conn.wireColor === 'purple'
                      ? '#A855F7'
                      : '#00D4FF';

                  return (
                    <g
                      key={idx}
                      onClick={() => setSelectedWire(idx)}
                      className="cursor-pointer group"
                    >
                      <path
                        d={`M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`}
                        fill="none"
                        stroke={isSelected ? '#FFFFFF' : strokeColor}
                        strokeWidth={isSelected ? '3.5' : '2'}
                        strokeOpacity={isSelected ? 1 : 0.85}
                        className="transition-all"
                      />
                      <circle cx={x1} cy={y1} r="3" fill={strokeColor} />
                      <circle cx={x2} cy={y2} r="3" fill={strokeColor} />
                    </g>
                  );
                })}

                {/* Schematic 2D Component Visual Images */}
                {initialComps.map((comp) => {
                  const def = componentLibrary[comp.type];
                  const w = def?.width || 100;
                  const h = def?.height || 80;

                  return (
                    <g key={comp.id} transform={`translate(${comp.x}, ${comp.y})`}>
                      {/* 2D Visual Image of Component */}
                      <image
                        href={def?.image || `/assets/components/${comp.type}.png`}
                        x="0"
                        y="0"
                        width={w}
                        height={h}
                        preserveAspectRatio="xMidYMid meet"
                        style={{ objectFit: 'contain' }}
                        className="filter drop-shadow-lg"
                      />

                      {/* Component Name Badge */}
                      <g transform={`translate(${w / 2}, -10)`} className="pointer-events-none select-none">
                        <rect
                          x="-50"
                          y="-10"
                          width="100"
                          height="16"
                          rx="4"
                          fill="#0F172A"
                          fillOpacity="0.85"
                          stroke="#00D4FF"
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="2"
                          fill="#00D4FF"
                          fontSize="8"
                          fontWeight="bold"
                          textAnchor="middle"
                          fontFamily="sans-serif"
                        >
                          {def?.name || comp.type}
                        </text>
                      </g>

                      {/* Pins on symbol */}
                      {def?.pins?.map((p) => (
                        <g key={p.id} transform={`translate(${p.x}, ${p.y})`}>
                          <circle cx="0" cy="0" r="3" fill="#38BDF8" />
                          <text
                            x="0"
                            y={p.y > h / 2 ? 10 : -5}
                            fill="#94A3B8"
                            fontSize="7"
                            textAnchor="middle"
                            fontFamily="monospace"
                          >
                            {p.id}
                          </text>
                        </g>
                      ))}
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
        </div>

        {/* Connection Explanation Panel (1 col) */}
        <div className="bg-electric-navy/70 border border-white/10 rounded-2xl p-6 flex flex-col justify-between shadow-glass">
          <div>
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/10">
              <Info size={18} className="text-electric-cyan" />
              <h3 className="font-display font-bold text-base text-white">Wiring Specifications</h3>
            </div>

            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              Click any conductor in the schematic or select from the list below to view signal specifications.
            </p>

            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
              {connections.map((conn, idx) => {
                const isSelected = selectedWire === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedWire(idx)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-cyan-500/15 border-cyan-400/50 shadow-neon-cyan'
                        : 'bg-white/5 border-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-xs font-bold text-cyan-300">
                        {conn.from.pinId} &rarr; {conn.to.pinId}
                      </span>
                      <span
                        className="w-3 h-3 rounded-full border border-black/40"
                        style={{
                          backgroundColor:
                            conn.wireColor === 'red'
                              ? '#EF4444'
                              : conn.wireColor === 'black'
                              ? '#1F2937'
                              : conn.wireColor === 'green'
                              ? '#10B981'
                              : conn.wireColor === 'yellow'
                              ? '#F59E0B'
                              : conn.wireColor === 'purple'
                              ? '#A855F7'
                              : '#3B82F6',
                        }}
                      />
                    </div>
                    <div className="text-[11px] text-gray-300">
                      {conn.description || 'Signal connection'}
                    </div>
                    <div className="text-[10px] text-gray-500 font-mono mt-1">
                      {conn.from.componentId} &bull; {conn.to.componentId}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10">
            <Button
              variant="primary"
              className="w-full shadow-neon-cyan"
              onClick={() => navigate(`/project/${project.slug}/circuit-builder`)}
            >
              <span>Build Virtual Circuit &rarr;</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="flex items-center justify-between pt-6 border-t border-white/10">
        <Button
          variant="secondary"
          onClick={() => navigate(`/project/${project.slug}/components`)}
        >
          <ArrowLeft size={16} />
          <span>Electronic Components</span>
        </Button>

        <Button
          variant="primary"
          onClick={() => navigate(`/project/${project.slug}/circuit-builder`)}
          className="shadow-neon-cyan"
        >
          <span>Next: Circuit Builder</span>
          <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  );
}

