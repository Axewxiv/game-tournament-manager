import { crearCrud } from './crudController.js';
import Usuario from '../models/Usuario.js';
import Videojuego from '../models/Videojuego.js';
import Jugador from '../models/Jugador.js';
import Torneo from '../models/Torneo.js';

export const usuarios = crearCrud(Usuario, {
    campos: ['username', 'email', 'password', 'rol']
});

export const videojuegos = crearCrud(Videojuego, {
    campos: ['nombre', 'descripcion', 'disponible']
});

export const jugadores = crearCrud(Jugador, {
    populate: ['usuario'],
    campos: ['usuario', 'gamertag']
});

export const torneos = crearCrud(Torneo, {
    populate: ['videojuego', 'organizador'],
    campos: ['videojuego', 'organizador', 'nombreTorneo', 'descripcion', 'tipoTorneo',
             'maxParticipantes', 'fechaInicio', 'fechaFin', 'status']
});
