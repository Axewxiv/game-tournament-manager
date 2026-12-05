export function noEncontrado(_req, res) {
    res.status(404).json({ error: 'Ruta no encontrada' });
}

export function manejarErrores(err, _req, res, _next) {
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            error: 'Datos inválidos',
            detalles: Object.values(err.errors).map((e) => e.message)
        });
    }
    if (err.name === 'CastError') {
        return res.status(400).json({ error: `Valor inválido en el campo "${err.path}"` });
    }
    if (err.code === 11000) {
        return res.status(409).json({ error: 'Registro duplicado', campos: err.keyValue });
    }
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
}
