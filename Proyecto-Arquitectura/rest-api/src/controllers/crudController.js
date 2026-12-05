import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Genera los 5 métodos del CRUD para cualquier modelo de Mongoose.
// populate -> relaciones que se devuelven completas
// campos   -> campos permitidos al crear/actualizar (evita asignación masiva)
export function crearCrud(Modelo, { populate = [], campos }) {

    const prepararDatos = async (body) => {
        const datos = {};
        for (const c of campos) if (body[c] !== undefined) datos[c] = body[c];
        if (datos.password) datos.password = await bcrypt.hash(datos.password, 10);
        return datos;
    };

    const idValido = (id) => mongoose.isValidObjectId(id);

    return {

        // CREATE
        crear: async (req, res, next) => {
            try {
                const doc = await Modelo.create(await prepararDatos(req.body));
                const completo = await Modelo.findById(doc._id).populate(populate);
                res.status(201).json(completo);
            } catch (e) { next(e); }
        },

        // READ (todos)
        listar: async (_req, res, next) => {
            try {
                res.json(await Modelo.find().populate(populate));
            } catch (e) { next(e); }
        },

        // READ (uno)
        obtener: async (req, res, next) => {
            try {
                if (!idValido(req.params.id)) return res.status(400).json({ error: 'ID inválido' });
                const doc = await Modelo.findById(req.params.id).populate(populate);
                if (!doc) return res.status(404).json({ error: 'Registro no encontrado' });
                res.json(doc);
            } catch (e) { next(e); }
        },

        // UPDATE
        actualizar: async (req, res, next) => {
            try {
                if (!idValido(req.params.id)) return res.status(400).json({ error: 'ID inválido' });
                const doc = await Modelo.findByIdAndUpdate(
                    req.params.id,
                    await prepararDatos(req.body),
                    { new: true, runValidators: true }
                ).populate(populate);
                if (!doc) return res.status(404).json({ error: 'Registro no encontrado' });
                res.json(doc);
            } catch (e) { next(e); }
        },

        // DELETE
        eliminar: async (req, res, next) => {
            try {
                if (!idValido(req.params.id)) return res.status(400).json({ error: 'ID inválido' });
                const doc = await Modelo.findByIdAndDelete(req.params.id);
                if (!doc) return res.status(404).json({ error: 'Registro no encontrado' });
                res.json({ mensaje: 'Registro eliminado correctamente', id: req.params.id });
            } catch (e) { next(e); }
        }
    };
}
