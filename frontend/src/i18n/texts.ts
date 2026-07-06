// Catálogo plano de textos de interfaz (regla R19: cero strings hardcodeados).
// Sin librería i18n: el proyecto es monoidioma y una función tipada cubre el
// requisito sin dependencias (R18/KISS). Añadir un idioma = añadir un catálogo.
const texts = {
    'positionDetail.back': 'Volver a posiciones',
    'positionDetail.load_error': 'No se pudo cargar la posición.',
    'positionDetail.move_error': 'No se pudo actualizar la fase del candidato. Se ha restaurado su posición.',
    'positionDetail.no_steps': 'Esta posición no tiene fases de entrevista definidas.',
    'positionDetail.average_score': 'Puntuación media',
    'positionDetail.candidates_count': 'candidatos',
    'common.loading': 'Cargando…',
} as const;

export type TextKey = keyof typeof texts;

// Tipada con TextKey: una clave inexistente es error de compilación, no un
// texto vacío en producción.
export const t = (key: TextKey): string => texts[key];
