const { Router } = require('express'); 
const router = Router();
const userController = require('../controllers/userController')
const authMiddleware = require('../middleware/authMiddleware')

router.get('/check', authMiddleware, userController.checkUser)
router.post('/login', userController.login)

module.exports = router