import mongoose from 'mongoose';

const usuarioSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true, trim: true },
    email:    { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, select: false },
    rol:      { type: String, required: true, enum: ['admin', 'organizador', 'jugador'], default: 'jugador' }
}, { collection: 'usuarios', versionKey: false });

export default mongoose.model('Usuario', usuarioSchema);
