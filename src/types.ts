export type Comuna = 'Temuco' | 'Pucón' | 'Villarrica';
export type Dificultad = 'Fácil' | 'Media' | 'Difícil';
export type TipoActividad =
    | 'Senderismo'
    | 'Trekking'
    | 'Cultura y Patrimonio'
    | 'Termas'
    | 'Deportes acuáticos'
    | 'Ciclismo'
    | string;

export type EstadoPublicacion = 'Publicado' | 'Pendiente' | 'Rechazado';

export interface Ubicacion {
    nombre: string;
    latitud: number;
    longitud: number;
}

export interface Ruta {
    id: number;
    nombre: string;
    comuna: Comuna | string;
    imagen: string;
    altImagen?: string;
    descripcionBreve: string;
    descripcionCompleta: string;
    descripcion?: string;
    dificultad: Dificultad;
    tipoActividad: TipoActividad;
    distanciaKm: number;
    horasSenderismo: number;
    fechaInicio: string;
    horaInicio: string;
    horario?: string; // Atención habitual en texto
    dias?: number[]; // Días con salida: 0 = domingo ... 6 = sábado
    horarios?: string[]; // Horas de salida "HH:MM"; vacío = acceso libre
    duracion?: string;
    destacado?: string;
    comoLlegar?: string;
    ubicacionAproximada?: boolean;
    ubicacionInicio: Ubicacion;
    ubicacionFin: Ubicacion;
    /** Recorrido real del sendero como lista de [latitud, longitud] (por ejemplo, desde un GPX). */
    trazado?: [number, number][];
    /** 'oficial' = GPX/recorrido del sendero; 'calculado' = camino sugerido por OSRM entre inicio y fin. */
    trazadoOrigen?: 'oficial' | 'calculado' | 'aproximado';
    /** Avisos de seguridad que la persona debe leer antes de ir (alerta volcánica, guía obligatorio, etc.). */
    advertencias?: string[];
    /** Checklist de lo que hay que llevar. */
    equipamiento?: string[];
    /** true si la ruta exige equipo técnico (crampones, kayak, bicicleta, equipo de rafting...). */
    equipoEspecial?: boolean;
    /** Autoría y licencia de la foto, cuando no es propia (por ejemplo, "Foto: Autor (CC BY-SA 4.0), Wikimedia Commons"). */
    creditoImagen?: string;
    /** Página de la foto en su fuente, donde está el detalle de la licencia. */
    fuenteImagen?: string;
    atractivos: string[];
    estado: EstadoPublicacion;
    puntajeSustentable: number;
    urlDetalle?: string;
}

export interface Inscripcion {
    id?: number;
    rutaId: number;
    nombreRuta?: string;
    fechaSalida: string;
    horaSalida?: string;
    nombreCompleto: string;
    correo: string;
    telefono?: string;
    cantidadPersonas: number;
    nivelExperiencia?: 'Principiante' | 'Intermedio' | 'Avanzado';
    aceptaCondiciones: boolean;
    fechaRegistro?: string;
}
