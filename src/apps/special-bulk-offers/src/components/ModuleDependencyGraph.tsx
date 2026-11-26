import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { BusinessModule } from '../types';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import {
  buildModuleDependencySubgraph,
  DependencyGraphNode
} from '../utils/moduleDependencies';
import {
  GitFork, ZoomIn, ZoomOut, RotateCcw,
  Plus, CheckCircle2, AlertTriangle, MousePointerClick
} from 'lucide-react';

interface ModuleDependencyGraphProps {
  focusModule: BusinessModule;
  onInspectModule: (mod: BusinessModule) => void;
}

interface SimNode extends d3.SimulationNodeDatum, DependencyGraphNode {
  radius: number;
}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  source: string | SimNode;
  target: string | SimNode;
  relation: 'requires';
}

export const ModuleDependencyGraph: React.FC<ModuleDependencyGraphProps> = ({
  focusModule,
  onInspectModule
}) => {
  const { modules, selectedModuleIds, selectMultipleModules } = useMsmeBooks();

  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [hoveredNode, setHoveredNode] = useState<DependencyGraphNode | null>(null);

  const subgraph = useMemo(
    () => buildModuleDependencySubgraph(focusModule, modules, selectedModuleIds),
    [focusModule, modules, selectedModuleIds]
  );

  // Detect dark mode for SVG text contrast
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const width = 680;
    const height = 310;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`);

    // Definitions: arrow markers & soft glow filter
    const defs = svg.append('defs');

    const createArrowMarker = (id: string, color: string) => {
      defs
        .append('marker')
        .attr('id', id)
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 9)
        .attr('refY', 0)
        .attr('markerWidth', 6.5)
        .attr('markerHeight', 6.5)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-4.5L9.5,0L0,4.5Z')
        .attr('fill', color);
    };

    createArrowMarker('arrow-default', isDark ? '#64748b' : '#94a3b8');
    createArrowMarker('arrow-prereq', '#f59e0b');
    createArrowMarker('arrow-active', '#84cc16');
    createArrowMarker('arrow-dependent', '#6366f1');

    // Subtle background grid inside zoomable group or fixed container
    const rootG = svg.append('g').attr('class', 'graph-root');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.55, 2.2])
      .on('zoom', (event) => {
        rootG.attr('transform', event.transform.toString());
      });

    zoomBehaviorRef.current = zoom;
    svg.call(zoom).on('dblclick.zoom', null);

    // Prepare mutable simulation copies
    const simNodes: SimNode[] = subgraph.nodes.map((n, index) => {
      const radius = n.role === 'focus' ? 23 : 16;
      const startX =
        n.role === 'focus'
          ? width * 0.5
          : n.role === 'dependent'
          ? width * 0.2
          : width * 0.8;
      const startY = height * 0.5 + ((index % 5) - 2) * 38;
      return {
        ...n,
        radius,
        x: startX,
        y: startY
      };
    });

    const simLinks: SimLink[] = subgraph.links.map(l => ({ ...l }));

    // Build adjacency lookup for hover highlighting
    const connectedByNode = new Map<string, Set<string>>();
    simNodes.forEach(n => connectedByNode.set(n.id, new Set([n.id])));
    simLinks.forEach(l => {
      const s = typeof l.source === 'string' ? l.source : l.source.id;
      const t = typeof l.target === 'string' ? l.target : l.target.id;
      connectedByNode.get(s)?.add(t);
      connectedByNode.get(t)?.add(s);
    });

    const simulation = d3
      .forceSimulation<SimNode>(simNodes)
      .force(
        'link',
        d3
          .forceLink<SimNode, SimLink>(simLinks)
          .id(d => d.id)
          .distance(125)
          .strength(0.75)
      )
      .force('charge', d3.forceManyBody().strength(-340))
      .force('collide', d3.forceCollide<SimNode>().radius(d => d.radius + 26).iterations(2))
      .force(
        'x',
        d3
          .forceX<SimNode>(d => {
            if (d.role === 'dependent') return width * 0.19;
            if (d.role === 'prerequisite') return width * 0.81;
            return width * 0.5;
          })
          .strength(d => (d.role === 'focus' ? 0.55 : 0.34))
      )
      .force('y', d3.forceY<SimNode>(height * 0.5).strength(0.18));

    // Draw links
    const linkLayer = rootG.append('g').attr('class', 'links-layer');
    const linkGroups = linkLayer
      .selectAll<SVGGElement, SimLink>('g.link-group')
      .data(simLinks)
      .enter()
      .append('g')
      .attr('class', 'link-group');

    const getEdgeStyle = (l: SimLink) => {
      const srcId = typeof l.source === 'string' ? l.source : l.source.id;
      const tgtId = typeof l.target === 'string' ? l.target : l.target.id;
      if (srcId === focusModule.id) {
        const tgtNode = simNodes.find(n => n.id === tgtId);
        if (tgtNode && !tgtNode.isCore && !tgtNode.isSelected) {
          return { stroke: '#f59e0b', marker: 'url(#arrow-prereq)', dash: '5,3' };
        }
        return { stroke: '#84cc16', marker: 'url(#arrow-active)', dash: 'none' };
      }
      if (tgtId === focusModule.id) {
        return { stroke: '#6366f1', marker: 'url(#arrow-dependent)', dash: 'none' };
      }
      return {
        stroke: isDark ? '#64748b' : '#94a3b8',
        marker: 'url(#arrow-default)',
        dash: '3,3'
      };
    };

    const linkPaths = linkGroups
      .append('path')
      .attr('fill', 'none')
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0.82)
      .attr('stroke', d => getEdgeStyle(d).stroke)
      .attr('stroke-dasharray', d => getEdgeStyle(d).dash)
      .attr('marker-end', d => getEdgeStyle(d).marker);

    // Draw nodes
    const nodeLayer = rootG.append('g').attr('class', 'nodes-layer');
    const nodeGroups = nodeLayer
      .selectAll<SVGGElement, SimNode>('g.node-group')
      .data(simNodes)
      .enter()
      .append('g')
      .attr('class', 'node-group')
      .style('cursor', d => (d.role === 'focus' ? 'grab' : 'pointer'));

    const getNodeVisuals = (d: SimNode) => {
      if (d.role === 'focus') {
        return {
          fill: '#1d4ed8',
          stroke: '#a3e635',
          strokeWidth: 3.5,
          dash: 'none',
          tag: 'INSPECTING'
        };
      }
      if (d.role === 'prerequisite') {
        if (d.isCore) {
          return {
            fill: '#059669',
            stroke: '#6ee7b7',
            strokeWidth: 2.5,
            dash: 'none',
            tag: 'CORE FREE'
          };
        }
        if (d.isSelected) {
          return {
            fill: '#2563eb',
            stroke: '#a3e635',
            strokeWidth: 2.5,
            dash: 'none',
            tag: 'IN BUNDLE'
          };
        }
        return {
          fill: isDark ? '#78350f' : '#fef3c7',
          stroke: '#f59e0b',
          strokeWidth: 2.5,
          dash: '4,2',
          tag: 'REQUIRED'
        };
      }
      // dependent
      return {
        fill: d.isSelected ? '#4f46e5' : isDark ? '#312e81' : '#eef2ff',
        stroke: '#6366f1',
        strokeWidth: 2.2,
        dash: 'none',
        tag: 'USES THIS'
      };
    };

    // Outer pulse ring on focus node
    nodeGroups
      .filter(d => d.role === 'focus')
      .append('circle')
      .attr('r', d => d.radius + 7)
      .attr('fill', 'none')
      .attr('stroke', '#a3e635')
      .attr('stroke-width', 1.5)
      .attr('stroke-opacity', 0.45)
      .attr('stroke-dasharray', '4,3');

    // Main node circle
    nodeGroups
      .append('circle')
      .attr('r', d => d.radius)
      .attr('fill', d => getNodeVisuals(d).fill)
      .attr('stroke', d => getNodeVisuals(d).stroke)
      .attr('stroke-width', d => getNodeVisuals(d).strokeWidth)
      .attr('stroke-dasharray', d => getNodeVisuals(d).dash);

    // Center glyph inside circle (abbreviation / status)
    nodeGroups
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('font-size', d => (d.role === 'focus' ? '10px' : '8.5px'))
      .attr('font-weight', '800')
      .attr('fill', d => {
        if (d.role === 'focus' || d.isCore || d.isSelected) return '#ffffff';
        return isDark ? '#fef3c7' : '#1e293b';
      })
      .style('pointer-events', 'none')
      .text(d => {
        const words = d.name.replace(/[^a-zA-Z0-9 ]/g, '').trim().split(/\s+/);
        if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
        return d.name.slice(0, 2).toUpperCase();
      });

    // Label background pill + text below node
    const labelGroups = nodeGroups.append('g').attr('transform', d => `translate(0, ${d.radius + 13})`);

    labelGroups
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('font-size', d => (d.role === 'focus' ? '10.5px' : '9.5px'))
      .attr('font-weight', d => (d.role === 'focus' ? '700' : '600'))
      .attr('fill', isDark ? '#f1f5f9' : '#0f172a')
      .attr('stroke', isDark ? '#0f172a' : '#ffffff')
      .attr('stroke-width', 3)
      .attr('paint-order', 'stroke')
      .style('pointer-events', 'none')
      .text(d => d.shortName);

    // Sub-role pill label
    labelGroups
      .append('text')
      .attr('y', 11)
      .attr('text-anchor', 'middle')
      .attr('font-size', '7.5px')
      .attr('font-weight', '700')
      .attr('fill', d => {
        if (d.role === 'focus') return isDark ? '#a3e635' : '#1d4ed8';
        if (d.role === 'prerequisite') {
          if (d.isCore) return isDark ? '#34d399' : '#059669';
          if (d.isSelected) return isDark ? '#a3e635' : '#2563eb';
          return isDark ? '#fbbf24' : '#d97706';
        }
        return isDark ? '#a5b4fc' : '#4f46e5';
      })
      .attr('stroke', isDark ? '#0f172a' : '#ffffff')
      .attr('stroke-width', 2.5)
      .attr('paint-order', 'stroke')
      .style('pointer-events', 'none')
      .text(d => getNodeVisuals(d).tag);

    // Interactions: Hover highlight + Click to navigate
    nodeGroups
      .on('mouseenter', function (_event, d) {
        setHoveredNode(d);
        const neighbors = connectedByNode.get(d.id) || new Set([d.id]);
        nodeGroups.transition().duration(140).style('opacity', n => (neighbors.has(n.id) ? 1 : 0.22));
        linkGroups.transition().duration(140).style('opacity', l => {
          const s = typeof l.source === 'string' ? l.source : l.source.id;
          const t = typeof l.target === 'string' ? l.target : l.target.id;
          return s === d.id || t === d.id ? 1 : 0.14;
        });
      })
      .on('mouseleave', function () {
        setHoveredNode(null);
        nodeGroups.transition().duration(140).style('opacity', 1);
        linkGroups.transition().duration(140).style('opacity', 1);
      })
      .on('click', (event, d) => {
        if (event.defaultPrevented) return; // Ignore drag release
        if (d.id !== focusModule.id) {
          onInspectModule(d.module);
        }
      });

    // D3 Drag behavior
    const dragBehavior = d3
      .drag<SVGGElement, SimNode>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.28).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    nodeGroups.call(dragBehavior);

    // Tick update: draw curved links trimmed cleanly at target node perimeter
    simulation.on('tick', () => {
      nodeGroups.attr('transform', d => {
        const clampedX = Math.max(46, Math.min(width - 46, d.x ?? width / 2));
        const clampedY = Math.max(34, Math.min(height - 42, d.y ?? height / 2));
        d.x = clampedX;
        d.y = clampedY;
        return `translate(${clampedX},${clampedY})`;
      });

      linkPaths.attr('d', d => {
        const src = d.source as SimNode;
        const tgt = d.target as SimNode;
        const sx = src.x ?? 0;
        const sy = src.y ?? 0;
        const tx = tgt.x ?? 0;
        const ty = tgt.y ?? 0;

        const dx = tx - sx;
        const dy = ty - sy;
        const dist = Math.hypot(dx, dy) || 1;

        // Trim line at source and target radius so arrowhead sits right at target edge
        const startOffset = src.radius + 2;
        const endOffset = tgt.radius + 6;
        if (dist <= startOffset + endOffset) {
          return `M${sx},${sy}L${tx},${ty}`;
        }

        const x1 = sx + (dx / dist) * startOffset;
        const y1 = sy + (dy / dist) * startOffset;
        const x2 = tx - (dx / dist) * endOffset;
        const y2 = ty - (dy / dist) * endOffset;

        // Subtle curve for clean visual separation
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2 - Math.min(18, dist * 0.08);
        return `M${x1},${y1}Q${midX},${midY} ${x2},${y2}`;
      });
    });

    return () => {
      simulation.stop();
    };
  }, [subgraph, focusModule.id, isDark, onInspectModule]);

  const handleZoom = (scaleFactor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(220)
      .call(zoomBehaviorRef.current.scaleBy, scaleFactor);
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(260)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  const handleBundleMissingPrerequisites = () => {
    if (subgraph.missingPaidPrerequisiteIds.length === 0) return;
    const merged = Array.from(
      new Set([...selectedModuleIds, ...subgraph.missingPaidPrerequisiteIds])
    );
    selectMultipleModules(merged);
  };

  const prerequisiteNodes = subgraph.nodes.filter(n => n.role === 'prerequisite');
  const dependentNodes = subgraph.nodes.filter(n => n.role === 'dependent');

  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2">
            <GitFork className="w-4 h-4 text-blue-600 dark:text-lime-400" />
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
              Module Dependency Graph
            </h4>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {prerequisiteNodes.length} Req · {dependentNodes.length} Dependent
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Arrows point from a module to the prerequisites it requires. Click any node to inspect or drag to rearrange.
          </p>
        </div>

        {/* Status & Bundle Action */}
        {subgraph.missingPaidPrerequisiteIds.length > 0 ? (
          <button
            type="button"
            onClick={handleBundleMissingPrerequisites}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>
              Add {subgraph.missingPaidPrerequisiteIds.length} Required{' '}
              {subgraph.missingPaidPrerequisiteIds.length === 1 ? 'Module' : 'Modules'}
            </span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">
            <CheckCircle2 className="w-3 h-3" />
            <span>
              {prerequisiteNodes.length === 0
                ? 'Standalone Foundation Module'
                : 'All Prerequisites Ready'}
            </span>
          </span>
        )}
      </div>

      {/* D3 Interactive SVG Canvas */}
      <div className="relative bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:18px_18px]">
        {/* Zoom Toolbar */}
        <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs border border-slate-200 dark:border-slate-700 rounded-lg p-1 shadow-xs">
          <button
            type="button"
            onClick={() => handleZoom(1.22)}
            title="Zoom in"
            aria-label="Zoom in dependency graph"
            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.82)}
            title="Zoom out"
            aria-label="Zoom out dependency graph"
            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetZoom}
            title="Reset zoom and position"
            aria-label="Reset zoom"
            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* SVG Element */}
        <svg
          ref={svgRef}
          className="w-full h-[270px] sm:h-[300px] select-none touch-none"
          role="img"
          aria-label={`Interactive D3 dependency graph for ${focusModule.name}`}
        />

        {/* Floating Hover Inspector Pill */}
        {hoveredNode && (
          <div className="absolute bottom-2.5 left-2.5 z-10 max-w-xs p-2.5 rounded-xl bg-slate-900/95 text-white border border-slate-700 shadow-lg pointer-events-none">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-lime-400">
              <span>
                {hoveredNode.role === 'focus'
                  ? 'Currently Inspecting'
                  : hoveredNode.role === 'prerequisite'
                  ? 'Required Dependency'
                  : 'Depends On This Module'}
              </span>
              <span>•</span>
              <span>{hoveredNode.isCore ? 'Core Free' : hoveredNode.isSelected ? 'In Bundle' : 'Missing Add-On'}</span>
            </div>
            <div className="text-xs font-bold mt-0.5">{hoveredNode.name}</div>
            <div className="text-[10px] text-slate-300">{hoveredNode.category}</div>
            {hoveredNode.id !== focusModule.id && (
              <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-blue-300">
                <MousePointerClick className="w-3 h-3" />
                <span>Click node to inspect details</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Legend & Quick Dependency Chips */}
      <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 flex flex-wrap items-center justify-between gap-2 text-[10px]">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-slate-600 dark:text-slate-300 font-medium">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-700 ring-2 ring-lime-400" />
            <span>Selected Module</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            <span>Core Prerequisite (Free)</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-amber-600" />
            <span>Missing Paid Dependency</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
            <span>Modules Using This</span>
          </span>
        </div>

        {subgraph.missingPaidPrerequisiteIds.length > 0 && (
          <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold">
            <AlertTriangle className="w-3 h-3" />
            <span>{subgraph.missingPaidPrerequisiteIds.length} prerequisite not yet in bundle</span>
          </span>
        )}
      </div>
    </div>
  );
};
