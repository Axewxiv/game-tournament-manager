import 'dotenv/config';
import mongoose from 'mongoose';

export async function conectarDB() {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error('Falta la variable de entorno MONGO_URI');

    // Reintenta unos segundos por si Mongo aún está arrancando
    for (let intento = 1; intento <= 10; intento++) {
        try {
            await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
            console.log('Conexión con MongoDB establecida correctamente');
            return;
        } catch (error) {
            console.log(`MongoDB no disponible (intento ${intento}/10): ${error.message}`);
            await new Promise((r) => setTimeout(r, 3000));
        }
    }
    throw new Error('No fue posible conectar con MongoDB');
}
