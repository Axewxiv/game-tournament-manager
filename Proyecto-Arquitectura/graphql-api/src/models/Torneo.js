import mongoose from 'mongoose';

const torneoSchema = new mongoose.Schema({
    videojuego:       { type: mongoose.Schema.Types.ObjectId, ref: 'Videojuego', required: true },
    organizador:      { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    nombreTorneo:     { type: String, required: true, trim: true },
    descripcion:      { type: String, required: true },
    tipoTorneo:       { type: String, required: true },
    maxParticipantes: { type: Number, required: true, min: 2 },
    fechaInicio:      { type: Date, required: true },
    fechaFin:         { type: Date, required: true },
    status:           { type: Boolean, default: true }
}, { collection: 'torneos', versionKey: false });

export default mongoose.model('Torneo', torneoSchema);
