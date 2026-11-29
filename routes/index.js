const express = require('express');
const { getHealth } = require('../controllers/healthController');
const aclRoutes = require('./aclRoutes');
const aairiRoutes = require('./aairiRoutes');

const router = express.Router();

router.get('/health', getHealth);
router.use('/acl', aclRoutes);
router.use('/', aairiRoutes);

module.exports = router;
