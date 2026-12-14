const router = require('express').Router();
const requireDeviceToken = require('../middleware/auth')
const { createReading, getLatestReading, getReadings, getVoltageCurrent, getTemperature, getStatistics } = require('../controllers/readingController');
const { getAlerts } = require('../controllers/alerts');

router.post('/', requireDeviceToken, createReading);
router.get('/latest', getLatestReading)
router.get('/readingList', getReadings)
router.get('/voltage-current', getVoltageCurrent)
router.get('/temperature', getTemperature)
router.get('/statistics', getStatistics)
router.get('/alerts', getAlerts)

module.exports = router;
