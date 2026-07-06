// Misma convención de URL absoluta que services/candidateService.js.
const API_BASE_URL = 'http://localhost:3010';

export interface InterviewStep {
    id: number;
    interviewFlowId: number;
    interviewTypeId: number;
    name: string;
    orderIndex: number;
}

export interface PositionFlow {
    positionName: string;
    steps: InterviewStep[];
}

export interface PositionCandidate {
    id: number; // candidateId
    applicationId: number;
    fullName: string;
    // El backend devuelve el NOMBRE de la fase, no su id
    // (backend/src/application/services/positionService.ts).
    currentInterviewStep: string;
    averageScore: number;
}

// El controller del backend envuelve la respuesta del service, produciendo un
// doble anidamiento interviewFlow.interviewFlow que aplanamos aquí para que la
// UI no dependa de esa peculiaridad.
interface InterviewFlowApiResponse {
    interviewFlow: {
        positionName: string;
        interviewFlow: {
            id: number;
            description: string;
            interviewSteps: InterviewStep[];
        };
    };
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${path}`, init);
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} en ${path}`);
    }
    return response.json();
}

export async function getPositionFlow(positionId: number): Promise<PositionFlow> {
    const data = await fetchJson<InterviewFlowApiResponse>(`/position/${positionId}/interviewflow`);
    const { positionName, interviewFlow } = data.interviewFlow;
    // Desempate por id: el seed tiene dos fases con el mismo orderIndex.
    const steps = [...interviewFlow.interviewSteps].sort(
        (a, b) => a.orderIndex - b.orderIndex || a.id - b.id
    );
    return { positionName, steps };
}

export async function getPositionCandidates(positionId: number): Promise<PositionCandidate[]> {
    return fetchJson<PositionCandidate[]>(`/position/${positionId}/candidates`);
}

// El endpoint real es PUT /candidates/:candidateId (sin sufijo /stage) y
// espera el id numérico de la nueva fase en currentInterviewStep.
export async function updateCandidateStep(
    candidateId: number,
    applicationId: number,
    newStepId: number
): Promise<void> {
    await fetchJson(`/candidates/${candidateId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId, currentInterviewStep: newStepId }),
    });
}
