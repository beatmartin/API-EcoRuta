import fs from 'node:fs';
import path from 'node:path';
import type { Inscripcion, Ruta } from './types.js';

// Los JSON se importan para que Vercel los incluya sí o sí en el bundle de la función.
import rutasSemilla from '../data/rutas.json' with { type: 'json' };
import inscripcionesSemilla from '../data/inscripciones.json' with { type: 'json' };

/**
 * Carpeta donde se leen y escriben los datos.
 * - Local: ./data del repo (se asume que los scripts npm corren desde la raíz).
 * - Vercel: el disco es de solo lectura salvo /tmp, así que se usa /tmp/ecoruta-data.
 *   OJO: /tmp no es persistente; se pierde cuando Vercel recicla la instancia.
 * - DATA_DIR permite forzar otra carpeta (por ejemplo, en pruebas).
 */
export const DATA_DIR = process.env.DATA_DIR
    || (process.env.VERCEL ? '/tmp/ecoruta-data' : path.resolve(process.cwd(), 'data'));

const ARCHIVOS = {
    rutas: { nombre: 'rutas.json', semilla: rutasSemilla as unknown as Ruta[] },
    inscripciones: { nombre: 'inscripciones.json', semilla: inscripcionesSemilla as unknown as Inscripcion[] }
};

type Coleccion = keyof typeof ARCHIVOS;

function rutaArchivo(coleccion: Coleccion): string {
    return path.join(DATA_DIR, ARCHIVOS[coleccion].nombre);
}

function asegurarArchivo(coleccion: Coleccion): void {
    const archivo = rutaArchivo(coleccion);
    if (fs.existsSync(archivo)) return;
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(archivo, JSON.stringify(ARCHIVOS[coleccion].semilla, null, 2), 'utf-8');
}

function leer<T>(coleccion: Coleccion): T[] {
    try {
        asegurarArchivo(coleccion);
        return JSON.parse(fs.readFileSync(rutaArchivo(coleccion), 'utf-8'));
    } catch (err) {
        console.error(`Error al leer ${ARCHIVOS[coleccion].nombre}:`, err);
        // Si no se puede leer el disco, al menos se responde con los datos del repo.
        return structuredClone(ARCHIVOS[coleccion].semilla) as T[];
    }
}

function guardar<T>(coleccion: Coleccion, datos: T[]): boolean {
    try {
        fs.mkdirSync(DATA_DIR, { recursive: true });
        fs.writeFileSync(rutaArchivo(coleccion), JSON.stringify(datos, null, 2), 'utf-8');
        return true;
    } catch (err) {
        console.error(`Error al guardar ${ARCHIVOS[coleccion].nombre}:`, err);
        return false;
    }
}

export const leerRutas = (): Ruta[] => leer<Ruta>('rutas');
export const guardarRutas = (rutas: Ruta[]): boolean => guardar('rutas', rutas);
export const leerInscripciones = (): Inscripcion[] => leer<Inscripcion>('inscripciones');
export const guardarInscripciones = (inscripciones: Inscripcion[]): boolean => guardar('inscripciones', inscripciones);
