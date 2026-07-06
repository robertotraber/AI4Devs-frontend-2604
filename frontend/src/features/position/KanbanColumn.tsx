import React from 'react';
import { Badge } from 'react-bootstrap';
import { useDroppable } from '@dnd-kit/core';
import { t } from '../../i18n/texts';
import { InterviewStep, PositionCandidate } from './positionService';
import CandidateCard from './CandidateCard';

interface KanbanColumnProps {
    step: InterviewStep;
    candidates: PositionCandidate[];
}

// Columna de una fase del proceso: zona droppable identificada por el id de la
// fase, de modo que event.over.id en el drop ES el stepId para el PUT.
const KanbanColumn: React.FC<KanbanColumnProps> = ({ step, candidates }) => {
    const { setNodeRef, isOver } = useDroppable({ id: step.id });
    const headingId = `step-${step.id}`;

    return (
        <section
            aria-labelledby={headingId}
            className={`kanban-column border rounded bg-light p-2 h-100${isOver ? ' kanban-column--over' : ''}`}
        >
            <h2 id={headingId} className="fs-6 d-flex justify-content-between align-items-center px-1">
                {step.name}
                <Badge bg="secondary" aria-label={`${candidates.length} ${t('positionDetail.candidates_count')}`}>
                    {candidates.length}
                </Badge>
            </h2>
            <ul ref={setNodeRef} className="kanban-column-list d-flex flex-column gap-2 m-0 p-1">
                {candidates.map((candidate) => (
                    <CandidateCard key={candidate.applicationId} candidate={candidate} fromStepId={step.id} />
                ))}
            </ul>
        </section>
    );
};

export default KanbanColumn;
