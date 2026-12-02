import { Router, Request, Response } from 'express';
import { leerRutas, guardarRutas } from '../storage.js';
import type { Ruta, Ubicacion } from '../types.js';

const router = Router();

function normalizar(texto: string): string {
    return (texto || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

/** Coordenadas reales de Chile/Araucanía: números finitos, dentro de rango y distintos de 0,0. */
function coordenadasValidas(u: any): boolean {
    return Boolean(u) && typeof u === 'object'
        && Number.isFinite(u.latitud) && Number.isFinite(u.longitud)
        && Math.abs(u.latitud) <= 90 && Math.abs(u.longitud) <= 180
        && !(u.latitud === 0 && u.longitud === 0);
}

function aUbicacion(u: any, nombrePorDefecto: string): Ubicacion {
    return {
        nombre: typeof u.nombre === 'string' && u.nombre.trim() ? u.nombre.trim() : nombrePorDefecto,
        latitud: u.latitud,
        longitud: u.longitud
    };
}

/**
 * GET /api/rutas (o /api/v1/rutas)
 * Retorna las rutas publicadas con soporte de filtros opcionales (HU-23, RN-02, RN-07)
 */
router.get('/', (req: Request, res: Response) => {
    try {
        const todas = leerRutas();
        // Solo rutas publicadas según RN-02
        let resultado = todas.filter(r => r.estado === 'Publicado');

        const { comuna, dificultad, tipoActividad, horasMax } = req.query;

        if (typeof comuna === 'string' && comuna.trim() !== '') {
            resultado = resultado.filter(r => normalizar(r.comuna) === normalizar(comuna));
        }

        if (typeof dificultad === 'string' && dificultad.trim() !== '') {
            resultado = resultado.filter(r => normalizar(r.dificultad) === normalizar(dificultad));
        }

        if (typeof tipoActividad === 'string' && tipoActividad.trim() !== '') {
            resultado = resultado.filter(r => normalizar(r.tipoActividad).includes(normalizar(tipoActividad)));
        }

        if (typeof horasMax === 'string') {
            const max = parseFloat(horasMax);
            if (!isNaN(max)) {
                resultado = resultado.filter(r => r.horasSenderismo <= max);
            }
        }

        res.status(200).json(resultado);
    } catch (error) {
        res.status(500).json({ error: 'Error interno del servidor al obtener rutas' });
    }
});

/**
 * GET /api/rutas/:id
 * Retorna el detalle de una ruta específica o 404
 */
router.get('/:id', (req: Request, res: Response) => {
    try {
        const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const id = parseInt(idParam, 10);
        if (isNaN(id)) {
            res.status(400).json({ error: 'El ID de la ruta debe ser un número entero válido' });
            return;
        }

        const todas = leerRutas();
        const ruta = todas.find(r => r.id === id && r.estado === 'Publicado');

        if (!ruta) {
            res.status(404).json({ error: `No se encontró la ruta con ID ${id} o no está publicada` });
            return;
        }

        res.status(200).json(ruta);
    } catch (error) {
        res.status(500).json({ error: 'Error interno del servidor al buscar la ruta' });
    }
});

/**
 * POST /api/rutas (Sprint 3 / HU-24)
 * Permite registrar nuevas propuestas de rutas, asignando estado 'Pendiente' para revisión del PO
 */
router.post('/', (req: Request, res: Response) => {
    try {
        const body = req.body;
        if (!body.nombre || !body.comuna || !body.dificultad) {
            res.status(400).json({ error: 'Faltan campos obligatorios: nombre, comuna, dificultad' });
            return;
        }

        if (!coordenadasValidas(body.ubicacionInicio)) {
            res.status(400).json({ error: 'ubicacionInicio debe incluir latitud y longitud válidas (no 0,0)' });
            return;
        }
        if (body.ubicacionFin !== undefined && !coordenadasValidas(body.ubicacionFin)) {
            res.status(400).json({ error: 'ubicacionFin debe incluir latitud y longitud válidas (no 0,0)' });
            return;
        }
        const inicio = aUbicacion(body.ubicacionInicio, String(body.nombre).trim());
        const fin = body.ubicacionFin !== undefined ? aUbicacion(body.ubicacionFin, inicio.nombre) : inicio;

        const todas = leerRutas();
        const nuevoId = todas.reduce((max, r) => Math.max(max, r.id), 0) + 1;

        const nuevaRuta: Ruta = {
            id: nuevoId,
            nombre: String(body.nombre).trim(),
            comuna: body.comuna,
            imagen: body.imagen || 'assets/imagenes/araucania.webp',
            altImagen: body.altImagen || `Imagen de ${body.nombre}`,
            descripcionBreve: body.descripcionBreve || body.descripcion || '',
            descripcionCompleta: body.descripcionCompleta || body.descripcion || '',
            descripcion: body.descripcion || body.descripcionBreve || '',
            dificultad: body.dificultad,
            tipoActividad: body.tipoActividad || 'Senderismo',
            distanciaKm: Number(body.distanciaKm) || 0,
            horasSenderismo: Number(body.horasSenderismo) || 1,
            fechaInicio: body.fechaInicio || new Date().toISOString().split('T')[0],
            horaInicio: body.horaInicio || '09:00',
            ubicacionInicio: inicio,
            ubicacionFin: fin,
            atractivos: Array.isArray(body.atractivos) ? body.atractivos : [],
            estado: 'Pendiente', // HU-24: queda pendiente para validación RN-02
            puntajeSustentable: Number(body.puntajeSustentable) || 0
        };

        todas.push(nuevaRuta);
        if (!guardarRutas(todas)) {
            res.status(500).json({ error: 'No se pudo guardar la ruta propuesta' });
            return;
        }

        res.status(201).json({
            mensaje: 'Ruta enviada correctamente. Ha quedado con estado Pendiente de validación.',
            ruta: nuevaRuta
        });
    } catch (error) {
        res.status(500).json({ error: 'Error al registrar la ruta propuesta' });
    }
});

export default router;
