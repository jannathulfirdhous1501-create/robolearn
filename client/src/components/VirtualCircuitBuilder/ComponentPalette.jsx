import React, { useState } from 'react';
import { Search, Plus, Layers } from 'lucide-react';
import { componentLibrary } from '../../data/circuitData';

export default function ComponentPalette({ onAddComponent, projectComponentIds = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Convert dictionary into array
  const allComponents = Object.entries(componentLibrary).map(([id, def]) => ({
    id,
    ...def,
  }));

  const categories = ['All', ...new Set(allComponents.map((c) => c.category || 'General'))];

  const filtered = allComponents.filter((comp) => {
    const matchesSearch =
      comp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      comp.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || comp.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="w-64 bg-electric-navy/90 backdrop-blur-md border border-white/10 rounded-xl p-4 flex flex-col h-full shadow-glass">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
        <Layers size={18} className="text-electric-cyan" />
        <h3 className="font-display font-bold text-sm text-white">Component Palette</h3>
      </div>

      {/* Search Input */}
      <div className="relative mb-3">
        <Search size={14} className="absolute left-2.5 top-2.5 text-gray-400" />
        <input
          type="text"
          placeholder="Filter components..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-black/40 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
        />
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 mb-3 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-2 py-0.5 rounded text-[10px] whitespace-nowrap transition-colors ${
              selectedCategory === cat
                ? 'bg-electric-cyan text-black font-semibold'
                : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Component List */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
        {filtered.map((comp) => {
          const isProjectRecommended = projectComponentIds.includes(comp.id);
          return (
            <div
              key={comp.id}
              onClick={() => onAddComponent(comp.id)}
              className="p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-cyan-500/40 hover:bg-white/10 cursor-pointer transition-all group flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={comp.image || `/assets/components/${comp.id}.png`}
                  alt={comp.name}
                  className="w-7 h-7 object-contain flex-shrink-0"
                  style={{ objectFit: 'contain' }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white group-hover:text-electric-cyan truncate">
                    {comp.name}
                  </div>
                  <div className="text-[10px] text-gray-400 flex items-center gap-1.5">
                    <span>{comp.pins?.length || 0} pins</span>
                    {isProjectRecommended && (
                      <span className="text-neon-green font-bold text-[9px]">• required</span>
                    )}
                  </div>
                </div>
              </div>

              <button
                className="p-1 rounded bg-white/5 group-hover:bg-cyan-500 group-hover:text-black text-gray-400 transition-colors"
                title="Add to canvas"
              >
                <Plus size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
