import { useCallback, useEffect, useState } from 'react';
import {
    getPositionCandidates,
    getPositionFlow,
    InterviewStep,
    PositionCandidate,
    updateCandidateStep,
} from './positionService';

export type KanbanStatus = 'loading' | 'error' | 'ready';

export interface UsePositionKanbanResult {
    positionName: string;
    steps: InterviewStep[];
    candidates: PositionCandidate[];
    status: KanbanStatus;
    moveError: boolean;
    dismissMoveError: () => void;
    moveCandidate: (candidateId: number, applicationId: number, newStepId: number) => Promise<void>;
}

// Separa los datos del kanban de la presentación: sin este hook, la página
// mezclaría fetch dual, mapeo de fases y rollback superando los límites de R2.
export function usePositionKanban(positionId: number): UsePositionKanbanResult {
    const [positionName, setPositionName] = useState('');
    const [steps, setSteps] = useState<InterviewStep[]>([]);
    const [candidates, setCandidates] = useState<PositionCandidate[]>([]);
    const [status, setStatus] = useState<KanbanStatus>('loading');
    const [moveError, setMoveError] = useState(false);

    useEffect(() => {
        // Evita setState tras unmount si el usuario navega durante la carga.
        let active = true;
        setStatus('loading');
        Promise.all([getPositionFlow(positionId), getPositionCandidates(positionId)])
            .then(([flow, positionCandidates]) => {
                if (!active) return;
                setPositionName(flow.positionName);
                setSteps(flow.steps);
                setCandidates(positionCandidates);
                setStatus('ready');
            })
            .catch(() => {
                if (active) setStatus('error');
            });
        return () => {
            active = false;
        };
    }, [positionId]);

    const moveCandidate = useCallback(
        async (candidateId: number, applicationId: number, newStepId: number) => {
            const newStep = steps.find((step) => step.id === newStepId);
            if (!newStep) return;
            // Actualización optimista: la tarjeta cambia de columna al instante
            // y se revierte solo si el backend rechaza el cambio.
            const previous = candidates;
            setCandidates((current) =>
                current.map((candidate) =>
                    candidate.applicationId === applicationId
                        ? { ...candidate, currentInterviewStep: newStep.name }
                        : candidate
                )
            );
            try {
                await updateCandidateStep(candidateId, applicationId, newStepId);
            } catch {
                setCandidates(previous);
                setMoveError(true);
            }
        },
        [steps, candidates]
    );

    const dismissMoveError = useCallback(() => setMoveError(false), []);

    return { positionName, steps, candidates, status, moveError, dismissMoveError, moveCandidate };
}
