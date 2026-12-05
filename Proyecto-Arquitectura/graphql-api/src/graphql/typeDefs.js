import gql from 'graphql-tag';

const typeDefs = gql`

    type Usuario {
        id: ID!
        username: String!
        email: String!
        rol: String!
    }

    type Videojuego {
        id: ID!
        nombre: String!
        descripcion: String!
        disponible: Boolean!
    }

    type Jugador {
        id: ID!
        gamertag: String!
        usuario: Usuario!
    }

    type Torneo {
        id: ID!
        nombreTorneo: String!
        descripcion: String!
        tipoTorneo: String!
        maxParticipantes: Int!
        fechaInicio: String!
        fechaFin: String!
        status: Boolean!
        videojuego: Videojuego!
        organizador: Usuario!
    }

    type MensajeEliminado {
        mensaje: String!
        id: ID!
    }

    # ---------- INPUTS ----------

    input UsuarioInput {
        username: String!
        email: String!
        password: String!
        rol: String
    }
    input UsuarioUpdateInput {
        username: String
        email: String
        password: String
        rol: String
    }

    input VideojuegoInput {
        nombre: String!
        descripcion: String!
        disponible: Boolean
    }
    input VideojuegoUpdateInput {
        nombre: String
        descripcion: String
        disponible: Boolean
    }

    input JugadorInput {
        usuario: ID!
        gamertag: String!
    }
    input JugadorUpdateInput {
        usuario: ID
        gamertag: String
    }

    input TorneoInput {
        videojuego: ID!
        organizador: ID!
        nombreTorneo: String!
        descripcion: String!
        tipoTorneo: String!
        maxParticipantes: Int!
        fechaInicio: String!
        fechaFin: String!
        status: Boolean
    }
    input TorneoUpdateInput {
        videojuego: ID
        organizador: ID
        nombreTorneo: String
        descripcion: String
        tipoTorneo: String
        maxParticipantes: Int
        fechaInicio: String
        fechaFin: String
        status: Boolean
    }

    # ---------- READ ----------

    type Query {
        obtenerUsuarios: [Usuario!]!
        obtenerUsuario(id: ID!): Usuario

        obtenerVideojuegos: [Videojuego!]!
        obtenerVideojuego(id: ID!): Videojuego

        obtenerJugadores: [Jugador!]!
        obtenerJugador(id: ID!): Jugador

        obtenerTorneos: [Torneo!]!
        obtenerTorneo(id: ID!): Torneo
    }

    # ---------- CREATE / UPDATE / DELETE ----------

    type Mutation {
        crearUsuario(input: UsuarioInput!): Usuario!
        actualizarUsuario(id: ID!, input: UsuarioUpdateInput!): Usuario!
        eliminarUsuario(id: ID!): MensajeEliminado!

        crearVideojuego(input: VideojuegoInput!): Videojuego!
        actualizarVideojuego(id: ID!, input: VideojuegoUpdateInput!): Videojuego!
        eliminarVideojuego(id: ID!): MensajeEliminado!

        crearJugador(input: JugadorInput!): Jugador!
        actualizarJugador(id: ID!, input: JugadorUpdateInput!): Jugador!
        eliminarJugador(id: ID!): MensajeEliminado!

        crearTorneo(input: TorneoInput!): Torneo!
        actualizarTorneo(id: ID!, input: TorneoUpdateInput!): Torneo!
        eliminarTorneo(id: ID!): MensajeEliminado!
    }
`;

export default typeDefs;
