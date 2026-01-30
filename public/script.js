let chart = null;

function showError(message) {
    const errorDiv = document.getElementById('error-message');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 5000);
}

function showInfo(message) {
    document.getElementById('dataInfo').textContent = message;
}

async function loadData() {
    const field = document.getElementById('fieldSelect').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    if (!startDate || !endDate) {
        showError('Please select both start and end dates');
        return;
    }
    
    try {
        const response = await fetch(`/api/measurements?field=${field}&start_date=${startDate}&end_date=${endDate}`);
        const result = await response.json();
        
        if (result.success) {
            showInfo(`Showing ${result.count} data points for ${result.field} from ${result.dateRange}`);
            renderChart(result.data, field);
        } else {
            showError(result.error || 'Failed to load data');
        }
    } catch (error) {
        showError('Network error: ' + error.message);
    }
}

async function loadMetrics() {
    const field = document.getElementById('fieldSelect').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    let url = `/api/measurements/metrics?field=${field}`;
    if (startDate) url += `&start_date=${startDate}`;
    if (endDate) url += `&end_date=${endDate}`;
    
    try {
        const response = await fetch(url);
        const result = await response.json();
        
        if (result.success) {
            updateMetrics(result.metrics);
        } else {
            showError(result.error || 'Failed to load metrics');
        }
    } catch (error) {
        showError('Network error: ' + error.message);
    }
}

function renderChart(data, field) {
    const ctx = document.getElementById('dataChart').getContext('2d');
    
    if (chart) {
        chart.destroy();
    }
    
    const labels = data.map(item => item.timestamp);
    const values = data.map(item => item[field]);
    
    const fieldNames = {
        'field1': 'Open Price',
        'field2': 'High Price',
        'field3': 'Close Price'
    };
    
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: fieldNames[field],
                data: values,
                borderColor: 'rgb(54, 162, 235)',
                backgroundColor: 'rgba(54, 162, 235, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Date'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Value'
                    }
                }
            }
        }
    });
}

function updateMetrics(metrics) {
    document.getElementById('avgValue').textContent = metrics.average.toFixed(2);
    document.getElementById('minValue').textContent = metrics.min.toFixed(2);
    document.getElementById('maxValue').textContent = metrics.max.toFixed(2);
    document.getElementById('stdValue').textContent = metrics.standardDeviation.toFixed(2);
}

document.addEventListener('DOMContentLoaded', function() {
    const today = new Date().toISOString().split('T')[0];
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    const lastMonthStr = lastMonth.toISOString().split('T')[0];
    
    document.getElementById('startDate').value = lastMonthStr;
    document.getElementById('endDate').value = today;
});