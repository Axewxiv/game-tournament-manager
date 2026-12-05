import { Router } from 'express';
import * as c from '../controllers/index.js';

function rutasCrud(controlador) {
    const r = Router();
    r.route('/').get(controlador.listar).post(controlador.crear);
    r.route('/:id').get(controlador.obtener).put(controlador.actualizar).delete(controlador.eliminar);
    return r;
}

const router = Router();

router.use('/usuarios', rutasCrud(c.usuarios));
router.use('/videojuegos', rutasCrud(c.videojuegos));
router.use('/jugadores', rutasCrud(c.jugadores));
router.use('/torneos', rutasCrud(c.torneos));

export default router;
