require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./app/config/database');

const app = express();
const PORT = process.env.PORT || 5000;



connectDB();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.get('/', (req, res) => {
    res.json({
        message: 'Analytics Platform API',
        version: '1.0.0',
        endpoints: {
            getData: 'GET /api/measurements?field=field1&start_date=2021-01-01&end_date=2021-12-31',
            getMetrics: 'GET /api/measurements/metrics?field=field1&start_date=2021-01-01&end_date=2021-12-31',
            getInfo: 'GET /api/measurements/info'
        }
    });
});

app.use('/api/measurements', require('./app/routes/measurementRoutes'));

app.use((req, res) => {
    res.status(404).json({
        error: 'Route not found',
        availableEndpoints: [
            'GET /',
            'GET /api/measurements/info',
            'GET /api/measurements',
            'GET /api/measurements/metrics'
        ]
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});