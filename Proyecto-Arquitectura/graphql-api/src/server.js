import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';

import { conectarDB } from './config/database.js';
import typeDefs from './graphql/typeDefs.js';
import resolvers from './graphql/resolvers.js';

const app = express();
const PORT = process.env.PORT || 3002;

const server = new ApolloServer({ typeDefs, resolvers });

try {
    await conectarDB();
    await server.start();

    app.get('/health', (_req, res) => res.json({ status: 'ok', api: 'GraphQL' }));
    app.use('/graphql', cors(), express.json(), expressMiddleware(server));

    app.listen(PORT, () => console.log(`API GraphQL escuchando en http://localhost:${PORT}/graphql`));
} catch (error) {
    console.error('Error al iniciar el servidor:', error.message);
    process.exit(1);
}
