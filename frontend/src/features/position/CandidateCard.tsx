import React from 'react';
import { Card } from 'react-bootstrap';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { t } from '../../i18n/texts';
import { PositionCandidate } from './positionService';

interface CandidateCardProps {
    candidate: PositionCandidate;
    fromStepId: number;
}

// Tarjeta arrastrable de un candidato. Los attributes/listeners de dnd-kit
// aportan role="button", tabIndex y aria-* — el drag por teclado (Espacio +
// flechas) funciona sin ARIA manual.
const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, fromStepId }) => {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        // applicationId es único por tarjeta dentro de la posición
        // (un mismo candidato podría tener varias aplicaciones).
        id: candidate.applicationId,
        data: { candidateId: candidate.id, applicationId: candidate.applicationId, fromStepId },
    });

    return (
        <li className="list-unstyled">
            <Card
                ref={setNodeRef}
                className={`shadow-sm candidate-card${isDragging ? ' candidate-card--dragging' : ''}`}
                style={{ transform: CSS.Translate.toString(transform) }}
                {...attributes}
                {...listeners}
            >
                <Card.Body className="py-2 px-3">
                    <Card.Title as="p" className="fs-6 mb-1">{candidate.fullName}</Card.Title>
                    <span className="badge bg-light text-dark border">
                        {t('positionDetail.average_score')}: {candidate.averageScore}
                    </span>
                </Card.Body>
            </Card>
        </li>
    );
};

export default CandidateCard;
