const express = require('express');
const router  = express.Router();
const c = require('../controllers/stockOutController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/report/daily', c.dailyReport);
router.get('/',             c.getAll);
router.get('/:id',          c.getOne);
router.post('/',            c.create);
router.put('/:id',          c.update);
router.delete('/:id',       c.remove);

module.exports = router;
