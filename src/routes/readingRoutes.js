const router = require('express').Router();
const requireDeviceToken = require('../middleware/auth')
const {createReading, getLatestReading, getReadings, getVoltageCurrent, getStatistics} = require('../controllers/readingController')

router.post('/', requireDeviceToken, createReading);
router.get('/latest', getLatestReading)
router.get('/readingList', getReadings)
router.get('/voltage-current', getVoltageCurrent)
router.get('/statistics', getStatistics)

module.exports = router;