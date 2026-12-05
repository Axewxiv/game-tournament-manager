import mongoose from 'mongoose';

const videojuegoSchema = new mongoose.Schema({
    nombre:      { type: String, required: true, trim: true },
    descripcion: { type: String, required: true },
    disponible:  { type: Boolean, default: true }
}, { collection: 'videojuegos', versionKey: false });

export default mongoose.model('Videojuego', videojuegoSchema);
