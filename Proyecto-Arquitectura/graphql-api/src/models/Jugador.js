import mongoose from 'mongoose';

const jugadorSchema = new mongoose.Schema({
    usuario:  { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    gamertag: { type: String, required: true, unique: true, trim: true }
}, { collection: 'jugadores', versionKey: false });

export default mongoose.model('Jugador', jugadorSchema);
