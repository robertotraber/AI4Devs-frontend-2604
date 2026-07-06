import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Col, Container, Row, Spinner } from 'react-bootstrap';
import { ArrowLeft } from 'react-bootstrap-icons';
import {
    DndContext,
    DragEndEvent,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { t } from '../../i18n/texts';
import { usePositionKanban } from './usePositionKanban';
import KanbanColumn from './KanbanColumn';
import './positionDetail.css';

// Página de detalle de una posición: kanban con una columna por fase del
// proceso. Solo orquesta — los datos viven en usePositionKanban (R2).
const PositionDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const positionId = Number(id);
    const { positionName, steps, candidates, status, moveError, dismissMoveError, moveCandidate } =
        usePositionKanban(positionId);

    const sensors = useSensors(
        // distance 5 evita que un click simple (o el foco por teclado) dispare un drag.
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor)
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const data = event.active.data.current as
            | { candidateId: number; applicationId: number; fromStepId: number }
            | undefined;
        if (!event.over || !data) return;
        const newStepId = Number(event.over.id);
        if (newStepId === data.fromStepId) return;
        moveCandidate(data.candidateId, data.applicationId, newStepId);
    };

    return (
        <Container className="mt-5">
            <header className="d-flex align-items-center gap-2 mb-4">
                <Button
                    variant="link"
                    className="p-0 text-dark"
                    aria-label={t('positionDetail.back')}
                    onClick={() => navigate('/positions')}
                >
                    <ArrowLeft size={28} aria-hidden="true" />
                </Button>
                <h1 className="fs-3 m-0">{positionName}</h1>
            </header>

            {status === 'loading' && (
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">{t('common.loading')}</span>
                </Spinner>
            )}

            {status === 'error' && (
                <Alert variant="danger" role="alert">
                    {t('positionDetail.load_error')}
                </Alert>
            )}

            {status === 'ready' && steps.length === 0 && (
                <Alert variant="info">{t('positionDetail.no_steps')}</Alert>
            )}

            {status === 'ready' && steps.length > 0 && (
                <>
                    {moveError && (
                        <Alert variant="danger" role="alert" dismissible onClose={dismissMoveError}>
                            {t('positionDetail.move_error')}
                        </Alert>
                    )}
                    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
                        <Row className="g-3">
                            {steps.map((step) => (
                                <Col key={step.id} xs={12} md={6} lg={3}>
                                    <KanbanColumn
                                        step={step}
                                        candidates={candidates.filter(
                                            (candidate) => candidate.currentInterviewStep === step.name
                                        )}
                                    />
                                </Col>
                            ))}
                        </Row>
                    </DndContext>
                </>
            )}
        </Container>
    );
};

export default PositionDetail;
