// Script de datos iniciales (se ejecuta con mongosh al crear el contenedor).
// Los _id son fijos para que las relaciones y las pruebas de Postman sean predecibles.

const dbTorneos = db.getSiblingDB('torneos');

// Hash bcrypt (10 rondas) de:  Admin123!  y  Jugador123!
const HASH_ADMIN   = '$2b$10$TKlmTuml6ASURMCwnJetB.R3j0kNmgv2RLXgMFcpgE/BsV21tgV5C';
const HASH_JUGADOR = '$2b$10$IWmCf1r2Sad5AGPYng5XhuEbOk0kysLyxe3R/UXsmFUVsBD4SD8lS';

const id = (hex) => ObjectId(hex.padStart(24, '0'));

dbTorneos.usuarios.insertMany([
  { _id: id('a1'), username: 'admin',   email: 'admin@torneos.com',   password: HASH_ADMIN,   rol: 'admin' },
  { _id: id('a2'), username: 'organizador', email: 'org@torneos.com',  password: HASH_ADMIN,   rol: 'organizador' },
  { _id: id('a3'), username: 'shadow',   email: 'shadow@torneos.com',  password: HASH_JUGADOR, rol: 'jugador' },
  { _id: id('a4'), username: 'luna',     email: 'luna@torneos.com',    password: HASH_JUGADOR, rol: 'jugador' },
  { _id: id('a5'), username: 'kratos99', email: 'kratos@torneos.com',  password: HASH_JUGADOR, rol: 'jugador' }
]);

dbTorneos.videojuegos.insertMany([
  { _id: id('b1'), nombre: 'Street Fighter 6', descripcion: 'Juego de pelea 1 vs 1', disponible: true },
  { _id: id('b2'), nombre: 'Rocket League',    descripcion: 'Fútbol con autos, 3 vs 3', disponible: true },
  { _id: id('b3'), nombre: 'Valorant',         descripcion: 'Shooter táctico 5 vs 5', disponible: true },
  { _id: id('b4'), nombre: 'Juego retirado',   descripcion: 'Ejemplo de juego no disponible', disponible: false }
]);

dbTorneos.jugadores.insertMany([
  { _id: id('c1'), usuario: id('a3'), gamertag: 'ShadowX' },
  { _id: id('c2'), usuario: id('a4'), gamertag: 'LunaStrike' },
  { _id: id('c3'), usuario: id('a5'), gamertag: 'Kratos_99' }
]);

dbTorneos.torneos.insertMany([
  {
    _id: id('d1'),
    videojuego: id('b1'),
    organizador: id('a2'),
    nombreTorneo: 'Copa Guadalajara SF6',
    descripcion: 'Torneo abierto de Street Fighter 6',
    tipoTorneo: 'eliminacion_directa',
    maxParticipantes: 16,
    fechaInicio: new Date('2026-12-12T16:00:00Z'),
    fechaFin:    new Date('2026-12-13T02:00:00Z'),
    status: true
  },
  {
    _id: id('d2'),
    videojuego: id('b2'),
    organizador: id('a2'),
    nombreTorneo: 'Liga Rocket Invierno',
    descripcion: 'Liga por equipos de Rocket League',
    tipoTorneo: 'round_robin',
    maxParticipantes: 8,
    fechaInicio: new Date('2027-01-10T18:00:00Z'),
    fechaFin:    new Date('2027-01-31T02:00:00Z'),
    status: true
  }
]);

// Índices únicos
dbTorneos.usuarios.createIndex({ email: 1 }, { unique: true });
dbTorneos.usuarios.createIndex({ username: 1 }, { unique: true });
dbTorneos.jugadores.createIndex({ gamertag: 1 }, { unique: true });

print('>>> Base de datos "torneos" inicializada con datos de ejemplo');
