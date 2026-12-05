import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { conectarDB } from './config/database.js';
import router from './routes/routes.js';
import { noEncontrado, manejarErrores } from './middleware/errores.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok', api: 'REST' }));
app.use('/api', router);

app.use(noEncontrado);
app.use(manejarErrores);

try {
    await conectarDB();
    app.listen(PORT, () => console.log(`API REST escuchando en http://localhost:${PORT}/api`));
} catch (error) {
    console.error('Error al iniciar el servidor:', error.message);
    process.exit(1);
}
