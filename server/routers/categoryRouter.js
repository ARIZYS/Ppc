const { Router } = require('express'); 
const router = Router();
const categoryController = require('../controllers/categoryController')
const authMiddleware = require('../middleware/authMiddleware')


router.get('/', categoryController.getAll)
router.post('/', authMiddleware, categoryController.post)
router.put('/:id', authMiddleware, categoryController.put)
router.delete('/:id', authMiddleware, categoryController.delete)

module.exports = router