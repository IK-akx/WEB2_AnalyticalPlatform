const Measurement = require('../models/Measurement');

const getMeasurements = async (req, res) => {
    try {
        const { field, start_date, end_date } = req.query;
        
        const startDate = new Date(start_date);
        const endDate = new Date(end_date);

        const data = await Measurement.find({
            timestamp: { 
                $gte: startDate, 
                $lte: endDate 
            }
        })
        .sort({ timestamp: 1 })
        .select(`timestamp ${field}`)
        .limit(1000);

        if (data.length === 0) {
            return res.status(404).json({ 
                error: 'No data found for the specified period' 
            });
        }

        const formattedData = data.map(item => ({
            timestamp: item.timestamp.toISOString().split('T')[0],
            [field]: item[field]
        }));

        res.json({
            success: true,
            count: data.length,
            field: field,
            dateRange: `${start_date} - ${end_date}`,
            data: formattedData
        });

    } catch (error) {
        console.error('Error fetching measurements:', error);
        res.status(500).json({ 
            error: 'Server error',
            message: error.message 
        });
    }
};

const getMetrics = async (req, res) => {
    try {
        const { field, start_date, end_date } = req.query;

        let dateFilter = {};
        if (start_date || end_date) {
            dateFilter.timestamp = {};
            if (start_date) dateFilter.timestamp.$gte = new Date(start_date);
            if (end_date) dateFilter.timestamp.$lte = new Date(end_date);
        }

        const data = await Measurement.find(dateFilter).select(`timestamp ${field}`);

        if (data.length === 0) {
            return res.status(404).json({ 
                error: 'No data found' 
            });
        }

        const values = data.map(d => d[field]).filter(v => v !== null && v !== undefined);

        if (values.length === 0) {
            return res.status(404).json({ 
                error: 'No numeric data available for metrics calculation' 
            });
        }

        const sum = values.reduce((a, b) => a + b, 0);
        const avg = sum / values.length;
        const min = Math.min(...values);
        const max = Math.max(...values);
        
        const squareDiffs = values.map(value => {
            const diff = value - avg;
            return diff * diff;
        });
        const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / values.length;
        const stdDev = Math.sqrt(avgSquareDiff);

        const response = {
            success: true,
            field: field,
            count: values.length,
            metrics: {
                average: parseFloat(avg.toFixed(4)),
                min: parseFloat(min.toFixed(4)),
                max: parseFloat(max.toFixed(4)),
                standardDeviation: parseFloat(stdDev.toFixed(4))
            }
        };

        if (start_date || end_date) {
            response.dateRange = `${start_date || 'Start'} - ${end_date || 'End'}`;
        }

        res.json(response);

    } catch (error) {
        console.error('Error calculating metrics:', error);
        res.status(500).json({ 
            error: 'Server error during metrics calculation',
            message: error.message 
        });
    }
};

const getInfo = async (req, res) => {
    try {
        const earliest = await Measurement.findOne().sort({ timestamp: 1 });
        const latest = await Measurement.findOne().sort({ timestamp: -1 });
        const totalCount = await Measurement.countDocuments();

        res.json({
            success: true,
            totalRecords: totalCount,
            dateRange: {
                earliest: earliest?.timestamp.toISOString().split('T')[0],
                latest: latest?.timestamp.toISOString().split('T')[0]
            },
            availableFields: ['field1', 'field2', 'field3'],
            fieldDescriptions: {
                field1: 'Open price',
                field2: 'High price',
                field3: 'Close price'
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getMeasurements, getMetrics, getInfo };