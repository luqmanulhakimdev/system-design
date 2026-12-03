import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  ZoomIn,
  ZoomOut,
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
  { top: string; left: string; right: string; stroke: string }
> = {
  peach: {
    top: 'var(--color-paper)',
    left: 'var(--color-paper-2)',
    right: 'var(--color-paper-3)',
    stroke: 'var(--color-ink)',
  },
  lavender: {
    top: 'var(--color-accent-wash)',
    left: 'var(--color-glyph-1)',
    right: 'var(--color-glyph-2)',
    stroke: 'var(--color-ink)',
  },
  green: {
    top: 'var(--color-accent-wash)',
    left: 'var(--color-glyph-2)',
    right: 'var(--color-glyph-3)',
    stroke: 'var(--color-accent-deep)',
  },
  blue: {
    top: 'var(--color-glyph-1)',
    left: 'var(--color-glyph-2)',
    right: 'var(--color-glyph-3)',
    stroke: 'var(--color-accent-edge)',
  },
  yellow: {
    top: 'var(--color-paper-2)',
    left: 'var(--color-paper-3)',
    right: 'var(--color-rule-2)',
    stroke: 'var(--color-ink)',
  },
  red: {
    top: 'var(--color-paper-2)',
    left: 'var(--color-paper-3)',
    right: 'var(--color-rule-2)',
    stroke: 'var(--color-error)',
  },
  neutral: {
    top: 'var(--color-paper)',
    left: 'var(--color-paper-2)',
    right: 'var(--color-paper-3)',
    stroke: 'var(--color-ink)',
  },
};

const PACKET_COLORS = {
  request: 'var(--color-accent)',
  response: 'var(--color-success)',
  failed: 'var(--color-error)',
};

const METRIC_TEXT_COLORS = {
  default: 'text-[var(--ink-primary)]',
  good: 'text-[var(--status-ok)]',
  warn: 'text-[var(--color-accent)]',
  bad: 'text-[var(--status-err)]',
};

function renderNodeIcon(shape: DiagramNode['shape']) {
  const iconProps = { size: 15, strokeWidth: 2, className: 'text-[var(--color-ink)]' };
  switch (shape) {
    case 'database':
      return <Database {...iconProps} />;
    case 'loadbalancer':
      return <GitFork {...iconProps} />;
    case 'gateway':
      return <Shield {...iconProps} />;
    case 'queue':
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
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const didDragRef = useRef(false);

  const t = UI_TEXT[lang].canvas;

  const zoomOut = () => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))));
  const zoomIn = () => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))));
  const zoomReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      setZoom((z) => Math.min(1.8, Math.max(0.6, Number((z + delta).toFixed(2)))));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  useEffect(() => {
    if (!isPanning) return;
    const onMouseMove = (e: MouseEvent) => {
      const start = dragStartRef.current;
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        didDragRef.current = true;
      }
      setPan({ x: start.panX + dx, y: start.panY + dy });
    };
    const onMouseUp = () => {
      setIsPanning(false);
      dragStartRef.current = null;
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [isPanning]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    didDragRef.current = false;
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    setIsPanning(true);
  };

  const nodeMap = useMemo(() => {
    const map = new Map<string, DiagramNode>();
    step.nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [step.nodes]);

  return (
    <div className="ink-card cut-panel iso-grid-bg relative flex flex-col justify-between overflow-hidden min-h-[370px] sm:min-h-[410px]">
      {/* Top Bar: Live Metrics + Controls */}
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-2 p-3 sm:p-4">
        <div className="flex flex-wrap border border-[var(--border-ink)] bg-[var(--bg-surface)] divide-x divide-[var(--border-soft)] rounded-[var(--radius-input)]">
          {step.metrics.map((metric) => (
            <div key={metric.label} className="px-3 py-1.5">
              <div className="font-display text-[11px] font-medium text-[var(--ink-muted)]">
                {metric.label.toLowerCase()}
              </div>
              <div
                className={`mt-0.5 font-mono-tech text-xs sm:text-sm font-medium num ${
                  METRIC_TEXT_COLORS[metric.tone ?? 'default']
                }`}
              >
                {metric.value}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center rounded-[var(--radius-input)] border border-[var(--border-ink)] bg-[var(--bg-surface)]">
            <button
              type="button"
              onClick={zoomOut}
              disabled={zoom <= 0.6}
              className="px-2 py-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
              title="Zoom out"
              aria-label="Zoom out"
            >
              <ZoomOut size={13} />
            </button>
            <button
              type="button"
              onClick={zoomReset}
              className="border-x border-[var(--border-soft)] px-2 py-1 font-mono-tech text-[11px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] cursor-pointer num"
              title="Reset zoom"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={zoomIn}
              disabled={zoom >= 1.8}
              className="px-2 py-1.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-40 cursor-pointer"
              title="Zoom in"
              aria-label="Zoom in"
            >
              <ZoomIn size={13} />
            </button>
          </div>

          <button
            type="button"
            onClick={onReplay}
            className="ink-btn flex items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-medium cursor-pointer"
            title="Replay animation (R)"
          >
            <RotateCcw size={13} />
            <span>{t.replay}</span>
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            className="ink-btn flex items-center gap-1.5 px-2.5 py-1.5 font-display text-xs font-medium cursor-pointer"
            title="Pause / Play animation (Space)"
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            <span>{isPlaying ? t.pause : t.play}</span>
          </button>
        </div>
      </div>

      {/* Optional Callout Banner */}
      {step.calloutBanner && (
        <div className="pointer-events-none relative z-10 flex justify-center px-3">
          <div className="rounded-[var(--radius-input)] border border-[var(--border-ink)] bg-[var(--bg-surface)] px-3.5 py-1 font-mono-tech text-xs text-[var(--ink-primary)]">
            {step.calloutBanner}
          </div>
        </div>
      )}

      {/* Center Interactive Isometric SVG (Zoomable & Pannable) */}
      <div
        ref={viewportRef}
        onMouseDown={handleMouseDown}
        onClickCapture={(e) => {
          if (didDragRef.current) {
            e.stopPropagation();
            didDragRef.current = false;
          }
        }}
        className={`relative flex-1 overflow-hidden px-2 py-1 select-none ${
          isPanning ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          className={`flex h-full min-h-[290px] w-full items-center justify-center ${
            isPanning ? '' : 'transition-transform duration-150'
          }`}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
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
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--color-ink)" />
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
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--color-error)" />
            </marker>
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
                  stroke={isFailed ? 'var(--color-error)' : 'var(--color-ink)'}
                  strokeWidth={1.6}
                  strokeDasharray={edge.dashed ? '5 4' : undefined}
                  markerEnd={isFailed ? 'url(#arrow-failed)' : 'url(#arrow-request)'}
                  opacity={0.85}
                />

                {edge.label && (
                  <g transform={`translate(${mx}, ${my - 8})`}>
                    <rect
                      x={-28}
                      y={-9}
                      width={56}
                      height={16}
                      rx={4}
                      fill="var(--color-paper)"
                      stroke="var(--color-rule-2)"
                      strokeWidth={1}
                    />
                    <text
                      textAnchor="middle"
                      y={3}
                      fontSize={9}
                      fontFamily="var(--font-outlier)"
                      fontWeight={500}
                      fill="var(--color-ink)"
                    >
                      {edge.label}
                    </text>
                  </g>
                )}

                {isPlaying && (
                  <circle r={4.5} fill={packetColor} stroke="var(--color-paper)" strokeWidth={1.2}>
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
              >
                {(node.highlight || isSelected) && (
                  <ellipse
                    cx={0}
                    cy={6}
                    rx={56}
                    ry={32}
                    fill="none"
                    stroke="var(--color-accent)"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                  />
                )}

                {node.shape === 'database' ? (
                  <g>
                    <path
                      d="M -30 -12 L -30 18 A 30 14 0 0 0 30 18 L 30 -12 Z"
                      fill={palette.left}
                      stroke={palette.stroke}
                      strokeWidth={1.6}
                    />
                    <ellipse
                      cx={0}
                      cy={-12}
                      rx={30}
                      ry={14}
                      fill={palette.top}
                      stroke={palette.stroke}
                      strokeWidth={1.6}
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
                  <g>
                    <polygon
                      points="0,-24 52,2 0,28 -52,2"
                      fill={palette.top}
                      stroke={palette.stroke}
                      strokeWidth={1.6}
                    />
                    <polygon
                      points="-52,2 0,28 0,36 -52,10"
                      fill={palette.left}
                      stroke={palette.stroke}
                      strokeWidth={1.6}
                    />
                    <polygon
                      points="52,2 0,28 0,36 52,10"
                      fill={palette.right}
                      stroke={palette.stroke}
                      strokeWidth={1.6}
                    />
                    {[
                      { x: -20, y: -4 },
                      { x: -7, y: -9 },
                      { x: 7, y: -9 },
                      { x: 20, y: -3 },
                      { x: -10, y: 4 },
                      { x: 5, y: 5 },
                    ].map((u, i) => (
                      <g key={i} transform={`translate(${u.x}, ${u.y})`}>
                        <rect
                          x={-3.5}
                          y={-2}
                          width={7}
                          height={9}
                          rx={3}
                          fill={i % 2 === 0 ? 'var(--color-accent)' : 'var(--color-ink-2)'}
                          stroke="var(--color-paper)"
                          strokeWidth={0.9}
                        />
                        <circle
                          cx={0}
                          cy={-5}
                          r={3}
                          fill={i % 2 === 0 ? 'var(--color-accent)' : 'var(--color-ink-2)'}
                          stroke="var(--color-paper)"
                          strokeWidth={0.9}
                        />
                      </g>
                    ))}
                  </g>
                ) : (
                  <g>
                    <polygon
                      points="0,-30 46,-6 0,18 -46,-6"
                      fill={palette.top}
                      stroke={palette.stroke}
                      strokeWidth={1.6}
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="-46,-6 0,18 0,34 -46,10"
                      fill={palette.left}
                      stroke={palette.stroke}
                      strokeWidth={1.6}
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="46,-6 0,18 0,34 46,10"
                      fill={palette.right}
                      stroke={palette.stroke}
                      strokeWidth={1.6}
                      strokeLinejoin="round"
                    />
                    <foreignObject x={-10} y={-22} width={20} height={20}>
                      <div className="flex h-full w-full items-center justify-center">
                        {renderNodeIcon(node.shape)}
                      </div>
                    </foreignObject>
                  </g>
                )}

                <g transform="translate(0, 44)">
                  <rect
                    x={-Math.max(42, node.label.length * 3.8 + 12)}
                    y={-10}
                    width={Math.max(84, node.label.length * 7.6 + 24)}
                    height={node.sublabel ? 28 : 19}
                    rx={5}
                    fill="var(--color-paper)"
                    stroke="var(--color-rule-2)"
                    strokeWidth={1.2}
                  />
                  <text
                    textAnchor="middle"
                    y={3}
                    fontSize={10.5}
                    fontFamily="var(--font-display)"
                    fontWeight={600}
                    fill="var(--color-ink)"
                  >
                    {node.label}
                  </text>
                  {node.sublabel && (
                    <text
                      textAnchor="middle"
                      y={14}
                      fontSize={8.5}
                      fontFamily="var(--font-outlier)"
                      fill="var(--color-muted)"
                    >
                      {node.sublabel}
                    </text>
                  )}
                </g>
              </g>
            );
          })}
          </svg>
        </div>

        {selectedNode && (
          <div className="absolute bottom-3 right-3 z-20 w-64 rounded-[var(--radius-card)] border border-[var(--border-ink)] bg-[var(--bg-surface)] p-3 shadow-md">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-display text-xs font-medium text-[var(--ink-muted)]">
                  {t.inspector}
                </div>
                <div className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                  {selectedNode.label}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNode(null)}
                className="rounded p-0.5 text-[var(--ink-muted)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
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
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-2 sm:px-4">
        <div className="flex items-center gap-4 font-display text-xs text-[var(--ink-secondary)]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-3 rounded-xs bg-[var(--color-accent)]" />
            {t.request}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-3 rounded-xs bg-[var(--status-ok)]" />
            {t.response}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-3 rounded-xs bg-[var(--status-err)]" />
            {t.failed}
          </span>
        </div>
        <span className="font-display text-xs text-[var(--ink-muted)]">
          {t.clickInspect}
        </span>
      </div>
    </div>
  );
};
