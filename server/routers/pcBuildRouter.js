const { Router } = require('express'); 
const router = Router();
const pc_buildsController = require('../controllers/pc_buildsController')
const authMiddleware = require('../middleware/authMiddleware')

router.get('/', pc_buildsController.getAll)
router.get('/:id', pc_buildsController.get)
router.post('/',authMiddleware, pc_buildsController.post)
router.put('/:id',authMiddleware, pc_buildsController.put)
router.delete('/:id',authMiddleware, pc_buildsController.delete)

module.exports = router