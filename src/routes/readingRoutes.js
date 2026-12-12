const router = require('express').Router();
const requireDeviceToken = require('../middleware/auth')
const {createReading, getLatestReading, getReadings} = require('../controllers/readingController')

router.post('/', requireDeviceToken, createReading);
router.get('/latest', getLatestReading)
router.get('/readingList', getReadings)

module.exports = router;