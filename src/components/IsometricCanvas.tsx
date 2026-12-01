import React, { useMemo, useState } from 'react';
import {
  Box,
  Database,
  GitFork,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Users,
  X,
} from 'lucide-react';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';
import type { DiagramEdge, DiagramNode, LessonStep, NodeTone } from '../types/curriculum';

interface IsometricCanvasProps {
  step: LessonStep;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onReplay: () => void;
  replayKey: number;
  lang: Language;
}

const TONE_PALETTE: Record<
  NodeTone,
  { top: string; left: string; right: string; badgeBg: string; stroke: string }
> = {
  peach: {
    top: '#F9CFA8',
    left: '#E8B17E',
    right: '#D99E67',
    badgeBg: '#FCE6D2',
    stroke: '#2A2823',
  },
  lavender: {
    top: '#DFD5F7',
    left: '#C4B3EB',
    right: '#B09CE0',
    badgeBg: '#EFEAFD',
    stroke: '#2A2823',
  },
  green: {
    top: '#CBEAC0',
    left: '#A4D495',
    right: '#8BC479',
    badgeBg: '#E6F5E0',
    stroke: '#2A2823',
  },
  blue: {
    top: '#C9E1F8',
    left: '#9EC5EB',
    right: '#83B2E0',
    badgeBg: '#E4F0FC',
    stroke: '#2A2823',
  },
  yellow: {
    top: '#FAEBA8',
    left: '#E8D378',
    right: '#D9C05B',
    badgeBg: '#FDF6D6',
    stroke: '#2A2823',
  },
  red: {
    top: '#F7C1BD',
    left: '#E39791',
    right: '#D47B74',
    badgeBg: '#FCE2E0',
    stroke: '#8B1E1A',
  },
  neutral: {
    top: '#EFECE3',
    left: '#DDD7C8',
    right: '#CCC5B4',
    badgeBg: '#F7F4EC',
    stroke: '#2A2823',
  },
};

const PACKET_COLORS = {
  request: '#E58E3C',
  response: '#4BA35C',
  failed: '#D9534F',
};

const METRIC_DOT_COLORS = {
  default: '#8A8478',
  good: '#4BA35C',
  warn: '#E58E3C',
  bad: '#D9534F',
};

const METRIC_TEXT_COLORS = {
  default: 'text-[var(--ink-primary)]',
  good: 'text-emerald-700 dark:text-emerald-400',
  warn: 'text-amber-700 dark:text-amber-400',
  bad: 'text-rose-700 dark:text-rose-400',
};

function renderNodeIcon(shape: DiagramNode['shape']) {
  const iconProps = { size: 15, strokeWidth: 2, className: 'text-[#2A2823]' };
  switch (shape) {
    case 'database':
      return <Database {...iconProps} />;
    case 'loadbalancer':
      return <GitFork {...iconProps} />;
    case 'gateway':
      return <Shield {...iconProps} />;
    case 'queue':
      return <Layers {...iconProps} />;
    case 'cache':
      return <Layers {...iconProps} />;
    case 'users':
      return <Users {...iconProps} />;
    default:
      return <Box {...iconProps} />;
  }
}

export const IsometricCanvas: React.FC<IsometricCanvasProps> = ({
  step,
  isPlaying,
  onTogglePlay,
  onReplay,
  replayKey,
  lang,
}) => {
  const [selectedNode, setSelectedNode] = useState<DiagramNode | null>(null);
  const t = UI_TEXT[lang].canvas;

  const nodeMap = useMemo(() => {
    const map = new Map<string, DiagramNode>();
    step.nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [step.nodes]);

  return (
    <div className="ink-card iso-grid-bg relative flex flex-col justify-between overflow-hidden min-h-[370px] sm:min-h-[410px]">
      {/* Top Bar: Live Metrics + Controls */}
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-2 p-3 sm:p-4">
        <div className="flex flex-wrap gap-2">
          {step.metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-lg border border-[var(--border-ink)] bg-[var(--bg-surface)]/95 px-2.5 py-1.5 shadow-[0_1.5px_0_var(--border-ink)] backdrop-blur-xs"
            >
              <div className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-wider text-[var(--ink-muted)]">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: METRIC_DOT_COLORS[metric.tone ?? 'default'] }}
                />
                {metric.label}
              </div>
              <div
                className={`mt-0.5 font-mono-tech text-xs sm:text-sm font-bold ${
                  METRIC_TEXT_COLORS[metric.tone ?? 'default']
                }`}
              >
                {metric.value}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReplay}
            className="ink-btn flex items-center gap-1.5 bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
            title="Replay animation (R)"
          >
            <RotateCcw size={13} />
            <span>{t.replay}</span>
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            className="ink-btn flex items-center gap-1.5 bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
            title="Pause / Play animation (Space)"
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            <span>{isPlaying ? t.pause : t.play}</span>
          </button>
        </div>
      </div>

      {/* Optional Callout Pill */}
      {step.calloutBanner && (
        <div className="pointer-events-none relative z-10 flex justify-center px-3">
          <div className="rounded-full border border-[var(--border-ink)] bg-[var(--bg-surface)]/95 px-3.5 py-1 font-mono-tech text-[11px] font-medium text-[var(--ink-primary)] shadow-xs">
            {step.calloutBanner}
          </div>
        </div>
      )}

      {/* Center Interactive Isometric SVG */}
      <div className="relative flex-1 flex items-center justify-center px-2 py-1">
        <svg
          key={`${step.id}-${replayKey}`}
          viewBox="0 0 680 390"
          className="h-full w-full max-h-[300px] sm:max-h-[330px] select-none"
          role="img"
          aria-label={`System architecture diagram for ${step.title}`}
        >
          <defs>
            <marker
              id="arrow-request"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2A2823" />
            </marker>
            <marker
              id="arrow-failed"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#D9534F" />
            </marker>
            <filter id="node-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="2.5" floodColor="#1f1e1a" floodOpacity="0.14" />
            </filter>
          </defs>

          {/* Edges & Animated Packets */}
          {step.edges.map((edge: DiagramEdge, idx: number) => {
            const from = nodeMap.get(edge.from);
            const to = nodeMap.get(edge.to);
            if (!from || !to) return null;

            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const len = Math.hypot(dx, dy) || 1;
            const padStart = 42;
            const padEnd = 44;
            const sx = from.x + (dx / len) * Math.min(padStart, len * 0.3);
            const sy = from.y + (dy / len) * Math.min(padStart, len * 0.3);
            const ex = to.x - (dx / len) * Math.min(padEnd, len * 0.3);
            const ey = to.y - (dy / len) * Math.min(padEnd, len * 0.3);

            // Slight curve for cleaner isometric routing
            const mx = (sx + ex) / 2;
            const my = (sy + ey) / 2 - (idx % 2 === 0 ? 10 : -10);
            const pathD = `M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`;
            const packetType = edge.packetType ?? 'request';
            const packetColor = PACKET_COLORS[packetType];
            const isFailed = packetType === 'failed';

            return (
              <g key={edge.id}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={isFailed ? '#D9534F' : '#2A2823'}
                  strokeWidth={1.8}
                  strokeDasharray={edge.dashed ? '5 4' : undefined}
                  markerEnd={isFailed ? 'url(#arrow-failed)' : 'url(#arrow-request)'}
                  opacity={0.85}
                />

                {edge.label && (
                  <g transform={`translate(${mx}, ${my - 8})`}>
                    <rect
                      x={-26}
                      y={-9}
                      width={52}
                      height={16}
                      rx={4}
                      fill="#FDFCF8"
                      stroke="#2A2823"
                      strokeWidth={1}
                    />
                    <text
                      textAnchor="middle"
                      y={3}
                      fontSize={9}
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight={600}
                      fill="#2A2823"
                    >
                      {edge.label}
                    </text>
                  </g>
                )}

                {isPlaying && (
                  <circle r={4.5} fill={packetColor} stroke="#1F1E1A" strokeWidth={1.2}>
                    <animateMotion
                      dur={`${1.9 + (idx % 3) * 0.35}s`}
                      repeatCount="indefinite"
                      path={pathD}
                      begin={`${idx * 0.22}s`}
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* Isometric Nodes */}
          {step.nodes.map((node) => {
            const palette = TONE_PALETTE[node.tone];
            const isSelected = selectedNode?.id === node.id;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedNode(isSelected ? null : node)}
                className="cursor-pointer transition-transform duration-150 hover:scale-[1.04]"
                opacity={node.dimmed ? 0.68 : 1}
                filter="url(#node-shadow)"
              >
                {/* Highlight Halo */}
                {(node.highlight || isSelected) && (
                  <ellipse
                    cx={0}
                    cy={6}
                    rx={56}
                    ry={32}
                    fill="none"
                    stroke={isSelected ? '#2A2823' : palette.stroke}
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                )}

                {node.shape === 'database' ? (
                  /* Isometric Cylinder Database */
                  <g>
                    <path
                      d="M -30 -12 L -30 18 A 30 14 0 0 0 30 18 L 30 -12 Z"
                      fill={palette.left}
                      stroke={palette.stroke}
                      strokeWidth={1.8}
                    />
                    <ellipse
                      cx={0}
                      cy={-12}
                      rx={30}
                      ry={14}
                      fill={palette.top}
                      stroke={palette.stroke}
                      strokeWidth={1.8}
                    />
                    <path
                      d="M -30 2 A 30 13 0 0 0 30 2"
                      fill="none"
                      stroke={palette.stroke}
                      strokeWidth={1.2}
                      opacity={0.55}
                    />
                  </g>
                ) : node.shape === 'users' ? (
                  /* Isometric Platform with People Dots */
                  <g>
                    <polygon
                      points="0,-24 52,2 0,28 -52,2"
                      fill={palette.top}
                      stroke={palette.stroke}
                      strokeWidth={1.8}
                    />
                    <polygon
                      points="-52,2 0,28 0,36 -52,10"
                      fill={palette.left}
                      stroke={palette.stroke}
                      strokeWidth={1.8}
                    />
                    <polygon
                      points="52,2 0,28 0,36 52,10"
                      fill={palette.right}
                      stroke={palette.stroke}
                      strokeWidth={1.8}
                    />
                    {/* Colorful little user figures */}
                    {[
                      { x: -20, y: -4, c: '#74B84A' },
                      { x: -7, y: -9, c: '#4BA3E3' },
                      { x: 7, y: -9, c: '#E58E3C' },
                      { x: 20, y: -3, c: '#8E6CE6' },
                      { x: -10, y: 4, c: '#E25E8D' },
                      { x: 5, y: 5, c: '#E8A838' },
                    ].map((u, i) => (
                      <g key={i} transform={`translate(${u.x}, ${u.y})`}>
                        <rect
                          x={-3.5}
                          y={-2}
                          width={7}
                          height={9}
                          rx={3}
                          fill={u.c}
                          stroke="#2A2823"
                          strokeWidth={1}
                        />
                        <circle cx={0} cy={-5} r={3} fill={u.c} stroke="#2A2823" strokeWidth={1} />
                      </g>
                    ))}
                  </g>
                ) : (
                  /* Isometric 3D Block (Box, LB, Gateway, Queue, Cache) */
                  <g>
                    {/* Top diamond */}
                    <polygon
                      points="0,-30 46,-6 0,18 -46,-6"
                      fill={palette.top}
                      stroke={palette.stroke}
                      strokeWidth={1.8}
                      strokeLinejoin="round"
                    />
                    {/* Left extruded face */}
                    <polygon
                      points="-46,-6 0,18 0,34 -46,10"
                      fill={palette.left}
                      stroke={palette.stroke}
                      strokeWidth={1.8}
                      strokeLinejoin="round"
                    />
                    {/* Right extruded face */}
                    <polygon
                      points="46,-6 0,18 0,34 46,10"
                      fill={palette.right}
                      stroke={palette.stroke}
                      strokeWidth={1.8}
                      strokeLinejoin="round"
                    />
                    {/* Center Icon Badge on Top Face */}
                    <foreignObject x={-10} y={-22} width={20} height={20}>
                      <div className="flex h-full w-full items-center justify-center">
                        {renderNodeIcon(node.shape)}
                      </div>
                    </foreignObject>
                  </g>
                )}

                {/* Label Pill Below Node */}
                <g transform="translate(0, 44)">
                  <rect
                    x={-Math.max(42, node.label.length * 3.8 + 12)}
                    y={-10}
                    width={Math.max(84, node.label.length * 7.6 + 24)}
                    height={node.sublabel ? 28 : 19}
                    rx={6}
                    fill="#FDFCF8"
                    stroke="#2A2823"
                    strokeWidth={1.2}
                  />
                  <text
                    textAnchor="middle"
                    y={3}
                    fontSize={10.5}
                    fontFamily="Space Grotesk, sans-serif"
                    fontWeight={700}
                    fill="#1F1E1A"
                  >
                    {node.label}
                  </text>
                  {node.sublabel && (
                    <text
                      textAnchor="middle"
                      y={14}
                      fontSize={8.5}
                      fontFamily="IBM Plex Mono, monospace"
                      fill="#5C584F"
                    >
                      {node.sublabel}
                    </text>
                  )}
                </g>
              </g>
            );
          })}
        </svg>

        {/* Click-to-Inspect Node Popover */}
        {selectedNode && (
          <div className="absolute bottom-3 right-3 z-20 w-64 rounded-lg border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] p-3 shadow-md">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
                  {t.inspector}
                </div>
                <div className="font-display text-sm font-bold text-[var(--ink-primary)]">
                  {selectedNode.label}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNode(null)}
                className="rounded p-0.5 text-[var(--ink-muted)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {selectedNode.detail}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Legend */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-3 pb-2.5 sm:px-4">
        <div className="flex items-center gap-4 text-[11px] font-mono-tech text-[var(--ink-secondary)]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#E58E3C] border border-[#2A2823]" />
            {t.request}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#4BA35C] border border-[#2A2823]" />
            {t.response}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#D9534F] border border-[#2A2823]" />
            {t.failed}
          </span>
        </div>
        <span className="text-[11px] font-mono-tech text-[var(--ink-muted)]">
          {t.clickInspect}
        </span>
      </div>
    </div>
  );
};
