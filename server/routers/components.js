const { Router } = require('express'); 
const router = Router();
const componentsController = require('../controllers/componentsController')
const authMiddleware = require('../middleware/authMiddleware')

router.get('/', authMiddleware,componentsController.getAll)
router.post('/', authMiddleware, componentsController.post)
router.put('/:id',authMiddleware, componentsController.put)
router.delete('/:id',authMiddleware, componentsController.delete)

module.exports = router