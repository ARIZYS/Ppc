const { Router } = require('express'); 
const router = Router();
const orderController = require('../controllers/orderController')
const authMiddleware = require('../middleware/authMiddleware')

router.get('/',authMiddleware, orderController.getAll)
router.get('/status',authMiddleware, orderController.getStatus)
router.get('/:id',authMiddleware, orderController.get)
router.post('/', orderController.post)
router.put('/:id',authMiddleware, orderController.put)
router.delete('/:id',authMiddleware, orderController.delete)

module.exports = router