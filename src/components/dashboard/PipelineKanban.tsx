import { useState } from 'react';
import { Candidate } from '@/contexts/CandidateContext';
import { Button } from '@/components/ui/button';
import { ScrollReveal } from '@/components/motion/ScrollChoreography';
import {
  STATUS_ORDER,
  computeMatchScore,
  getAvatarTone,
  getInitials,
  getStatusStyle,
} from '@/lib/candidateUtils';
import { ArrowRight, GripVertical, MapPin } from 'lucide-react';

interface PipelineKanbanProps {
  candidates: Candidate[];
  onMoveStatus: (id: string, status: Candidate['status']) => void;
  onSelectCandidate: (candidate: Candidate) => void;
}

export function PipelineKanban({
  candidates,
  onMoveStatus,
  onSelectCandidate,
}: PipelineKanbanProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<Candidate['status'] | null>(null);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleDrop = (e: React.DragEvent, status: Candidate['status']) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedId;
    if (id) {
      const target = candidates.find((c) => c.id === id);
      if (target && target.status !== status) {
        onMoveStatus(id, status);
      }
    }
    setDraggedId(null);
    setDragOverCol(null);
  };

  const getNextStage = (
    status: Candidate['status']
  ): Candidate['status'] | null => {
    if (status === 'New') return 'Screened';
    if (status === 'Screened') return 'Interviewed';
    if (status === 'Interviewed') return 'Hired';
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold">
            Stage Pipeline Board
          </h3>
          <p className="text-xs text-muted-foreground">
            Drag candidate dossiers across columns or click Advance to update stage.
          </p>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          {candidates.length} dossiers in board
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
        {STATUS_ORDER.map((stage, colIdx) => {
          const style = getStatusStyle(stage);
          const stageCandidates = candidates.filter((c) => c.status === stage);
          const isOver = dragOverCol === stage;

          return (
            <ScrollReveal key={stage} variant="rise" delay={colIdx * 65}>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverCol !== stage) setDragOverCol(stage);
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => handleDrop(e, stage)}
                className={`rounded-xl border border-border/90 border-t-2 ${style.columnAccent} bg-secondary/35 p-3 min-h-[420px] flex flex-col transition-colors ${
                  isOver ? 'ring-2 ring-signal/50 bg-signal-soft/30' : ''
                }`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between px-1 pb-2.5 mb-2.5 border-b border-border/70">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${style.dot}`} />
                    <span className="font-display font-semibold text-xs uppercase tracking-wider">
                      {stage}
                    </span>
                  </div>
                  <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-card border border-border/80 text-muted-foreground">
                    {stageCandidates.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="space-y-2.5 flex-1">
                  {stageCandidates.map((candidate) => {
                    const score = computeMatchScore(candidate);
                    const nextStage = getNextStage(candidate.status);

                    return (
                      <div
                        key={candidate.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, candidate.id)}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverCol(null);
                        }}
                        onClick={() => onSelectCandidate(candidate)}
                        className={`group rounded-lg bg-card border border-border/90 p-3.5 cursor-pointer hover:border-foreground/30 transition-all ${
                          draggedId === candidate.id
                            ? 'opacity-45 scale-[0.98]'
                            : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-7 h-7 rounded-md ring-1 flex items-center justify-center font-mono font-semibold text-[11px] shrink-0 ${getAvatarTone(
                                candidate.name
                              )}`}
                            >
                              {getInitials(candidate.name)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate group-hover:text-signal transition-colors">
                                {candidate.name}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {candidate.jobRole}
                              </p>
                            </div>
                          </div>
                          <GripVertical className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-muted-foreground shrink-0 mt-0.5" />
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-2.5">
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              {candidate.location || 'Remote'}
                            </span>
                          </span>
                          <span className="font-mono font-semibold text-foreground shrink-0 ml-2">
                            {score}%
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1 mb-3">
                          {candidate.skills.slice(0, 2).map((skill, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-foreground/80 font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                          {candidate.skills.length > 2 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                              +{candidate.skills.length - 2}
                            </span>
                          )}
                        </div>

                        {nextStage && (
                          <div className="pt-2 border-t border-border/60 flex items-center justify-between">
                            <span className="text-[10px] font-mono text-muted-foreground">
                              {candidate.workExperience || 'Exp N/A'}
                            </span>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 px-2 text-[11px] rounded text-signal hover:bg-signal-soft"
                              onClick={(e) => {
                                e.stopPropagation();
                                onMoveStatus(candidate.id, nextStage);
                              }}
                            >
                              {nextStage}
                              <ArrowRight className="w-3 h-3 ml-1" />
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {stageCandidates.length === 0 && (
                    <div className="h-24 rounded-lg border border-dashed border-border flex items-center justify-center text-xs text-muted-foreground/70 text-center px-3">
                      Drop dossier here
                    </div>
                  )}
                </div>
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
}
