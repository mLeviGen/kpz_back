import { Router } from 'express';

import auth from './auth';
import { rawMaterials, suppliers, supplies } from './catalog';
import users from './users';

const router = Router();

router.use('/auth', auth);
router.use('/users', users);
router.use('/suppliers', suppliers);
router.use('/raw-materials', rawMaterials);
router.use('/supplies', supplies);

export default router;
