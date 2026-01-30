const { isValidDate, isValidDateFormat } = require('../utils/dateUtils');

const validFields = ['field1', 'field2', 'field3'];

const validateMeasurementParams = (req, res, next) => {
    const { field, start_date, end_date } = req.query;

    if (!field || !start_date || !end_date) {
        return res.status(400).json({ 
            error: 'Missing parameters: field, start_date, end_date are required' 
        });
    }

    if (!validFields.includes(field)) {
        return res.status(400).json({ 
            error: `Invalid field '${field}'. Valid fields: ${validFields.join(', ')}` 
        });
    }

    if (!isValidDateFormat(start_date) || !isValidDateFormat(end_date)) {
        return res.status(400).json({ 
            error: 'Dates must be in YYYY-MM-DD format' 
        });
    }

    if (!isValidDate(start_date) || !isValidDate(end_date)) {
        return res.status(400).json({ 
            error: 'Invalid date' 
        });
    }

    const startDate = new Date(start_date);
    const endDate = new Date(end_date);

    if (startDate > endDate) {
        return res.status(400).json({ 
            error: 'Start date cannot be after end date' 
        });
    }

    next();
};

const validateMetricsParams = (req, res, next) => {
    const { field, start_date, end_date } = req.query;

    if (!field) {
        return res.status(400).json({ 
            error: 'Missing parameter: field is required' 
        });
    }

    if (!validFields.includes(field)) {
        return res.status(400).json({ 
            error: `Invalid field '${field}'. Valid fields: ${validFields.join(', ')}` 
        });
    }

    if (start_date && !isValidDateFormat(start_date)) {
        return res.status(400).json({ 
            error: 'start_date must be in YYYY-MM-DD format' 
        });
    }

    if (end_date && !isValidDateFormat(end_date)) {
        return res.status(400).json({ 
            error: 'end_date must be in YYYY-MM-DD format' 
        });
    }

    if (start_date && end_date && new Date(start_date) > new Date(end_date)) {
        return res.status(400).json({ 
            error: 'Start date cannot be after end date' 
        });
    }

    next();
};

module.exports = { validateMeasurementParams, validateMetricsParams, validFields };