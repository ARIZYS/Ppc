const { Router } = require('express');
const router = Router();

const category = require('./categoryRouter');
const orders = require('./orderRouter');
const pc_builds = require('./pcBuildRouter');
const products = require('./productRouter');
const user = require('./userRouter');
const service = require('./serviceRouter');
const components = require('./components');

router.use('/category', category);
router.use('/orders', orders);
router.use('/pc_builds', pc_builds);
router.use('/products', products);
router.use('/service', service);
router.use('/user', user);
router.use('/components', components);


module.exports = router;