const router = require('express').Router();
const requireDeviceToken = require('../middleware/auth')
const {createReading, getLatestReading} = require('../controllers/readingController')

router.post('/', requireDeviceToken, createReading);
router.get('/latest', getLatestReading)

module.exports = router;