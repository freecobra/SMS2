const express = require('express');
const router  = express.Router();
const c = require('../controllers/stockInController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/items/list', c.getItemNames);
router.get('/',           c.getAll);
router.get('/:id',        c.getOne);
router.post('/',          c.create);
router.put('/:id',        c.update);
router.delete('/:id',     c.remove);

module.exports = router;
