import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { GraphQLError } from 'graphql';

import Usuario from '../models/Usuario.js';
import Videojuego from '../models/Videojuego.js';
import Jugador from '../models/Jugador.js';
import Torneo from '../models/Torneo.js';

// ---------- utilidades ----------

function error(mensaje, code) {
    return new GraphQLError(mensaje, { extensions: { code } });
}

function validarId(id) {
    if (!mongoose.isValidObjectId(id)) throw error('ID inválido', 'BAD_USER_INPUT');
}

// Convierte errores de Mongoose en errores de GraphQL legibles
async function ejecutar(fn) {
    try {
        return await fn();
    } catch (e) {
        if (e instanceof GraphQLError) throw e;
        if (e.name === 'ValidationError') {
            throw error(Object.values(e.errors).map((x) => x.message).join('; '), 'BAD_USER_INPUT');
        }
        if (e.name === 'CastError') throw error(`Valor inválido en "${e.path}"`, 'BAD_USER_INPUT');
        if (e.code === 11000) throw error(`Registro duplicado: ${JSON.stringify(e.keyValue)}`, 'BAD_USER_INPUT');
        throw e;
    }
}

async function prepararDatos(input) {
    const datos = { ...input };
    if (datos.password) datos.password = await bcrypt.hash(datos.password, 10);
    return datos;
}

// Genera el CRUD de un modelo: listar, obtener, crear, actualizar y eliminar
function crud(Modelo) {
    return {
        listar: () => Modelo.find(),

        obtener: (_, { id }) => {
            validarId(id);
            return Modelo.findById(id);
        },

        crear: (_, { input }) => ejecutar(async () =>
            Modelo.create(await prepararDatos(input))),

        actualizar: (_, { id, input }) => ejecutar(async () => {
            validarId(id);
            const doc = await Modelo.findByIdAndUpdate(
                id, await prepararDatos(input), { new: true, runValidators: true }
            );
            if (!doc) throw error('Registro no encontrado', 'NOT_FOUND');
            return doc;
        }),

        eliminar: (_, { id }) => ejecutar(async () => {
            validarId(id);
            const doc = await Modelo.findByIdAndDelete(id);
            if (!doc) throw error('Registro no encontrado', 'NOT_FOUND');
            return { mensaje: 'Registro eliminado correctamente', id };
        })
    };
}

const usuarios = crud(Usuario);
const videojuegos = crud(Videojuego);
const jugadores = crud(Jugador);
const torneos = crud(Torneo);

const aISO = (fecha) => (fecha instanceof Date ? fecha.toISOString() : fecha);

// ---------- resolvers ----------

const resolvers = {

    Query: {
        obtenerUsuarios: usuarios.listar,
        obtenerUsuario: usuarios.obtener,

        obtenerVideojuegos: videojuegos.listar,
        obtenerVideojuego: videojuegos.obtener,

        obtenerJugadores: jugadores.listar,
        obtenerJugador: jugadores.obtener,

        obtenerTorneos: torneos.listar,
        obtenerTorneo: torneos.obtener
    },

    Mutation: {
        crearUsuario: usuarios.crear,
        actualizarUsuario: usuarios.actualizar,
        eliminarUsuario: usuarios.eliminar,

        crearVideojuego: videojuegos.crear,
        actualizarVideojuego: videojuegos.actualizar,
        eliminarVideojuego: videojuegos.eliminar,

        crearJugador: jugadores.crear,
        actualizarJugador: jugadores.actualizar,
        eliminarJugador: jugadores.eliminar,

        crearTorneo: torneos.crear,
        actualizarTorneo: torneos.actualizar,
        eliminarTorneo: torneos.eliminar
    },

    // Relaciones: GraphQL las resuelve solo si el cliente las pide
    Jugador: {
        usuario: (padre) => Usuario.findById(padre.usuario)
    },

    Torneo: {
        videojuego: (padre) => Videojuego.findById(padre.videojuego),
        organizador: (padre) => Usuario.findById(padre.organizador),
        fechaInicio: (padre) => aISO(padre.fechaInicio),
        fechaFin: (padre) => aISO(padre.fechaFin)
    }
};

export default resolvers;
