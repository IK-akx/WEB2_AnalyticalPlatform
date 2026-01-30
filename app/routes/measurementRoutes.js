const express = require('express');
const router = express.Router();
const { getMeasurements, getMetrics, getInfo } = require('../controllers/measurementController');
const { validateMeasurementParams, validateMetricsParams } = require('../middleware/validation');

router.get('/info', getInfo);
router.get('/', validateMeasurementParams, getMeasurements);
router.get('/metrics', validateMetricsParams, getMetrics);

module.exports = router;