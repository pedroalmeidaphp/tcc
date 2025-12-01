// ===== ELEMENTOS DO DOM =====
const loadingSpinner = document.getElementById('loadingSpinner');
const dashboardContent = document.getElementById('dashboardContent');
const emptyState = document.getElementById('emptyState');
const errorState = document.getElementById('errorState');
const retryBtn = document.getElementById('retryBtn');

// ===== GRÁFICOS =====
let distributionChart = null;
let confidenceChart = null;

// ===== EVENT LISTENERS =====
retryBtn.addEventListener('click', loadDashboard);

// ===== FUNÇÕES =====

async function loadDashboard() {
    showLoading();
    
    try {
        // Carregar estatísticas
        const response = await fetch('/api/model-info');
        const modelInfo = await response.json();

        if (!response.ok || !modelInfo.loaded) {
            showError();
            return;
        }

        // Simular dados de histórico (em produção, viria do backend)
        // Por enquanto, vamos usar dados mock
        const stats = getMockStatistics();

        if (stats.total_predictions === 0) {
            showEmpty();
            return;
        }

        // Atualizar estatísticas
        updateStatistics(stats);
        
        // Atualizar métricas do modelo
        updateMetrics(modelInfo.metrics);

        // Criar gráficos
        createCharts(stats);

        // Atualizar histórico
        updateHistory(stats);

        // Atualizar informações do modelo
        updateModelInfo(modelInfo);

        showContent();

    } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
        showError();
    }
}

function updateStatistics(stats) {
    document.getElementById('totalPredictions').textContent = stats.total_predictions;
    document.getElementById('avgConfidence').textContent = `${stats.average_confidence}%`;
    document.getElementById('covid19Count').textContent = stats.class_distribution['COVID-19'] || 0;
    document.getElementById('viralCount').textContent = stats.class_distribution['Pneumonia Viral'] || 0;
}

function updateMetrics(metrics) {
    if (!metrics) return;
    
    document.getElementById('metricAccuracy').textContent = `${(metrics.accuracy * 100).toFixed(1)}%`;
    document.getElementById('metricPrecision').textContent = `${(metrics.precision * 100).toFixed(1)}%`;
    document.getElementById('metricRecall').textContent = `${(metrics.recall * 100).toFixed(1)}%`;
    document.getElementById('metricF1').textContent = `${(metrics.f1_score * 100).toFixed(1)}%`;
}

function createCharts(stats) {
    // Gráfico de Distribuição
    const distributionCtx = document.getElementById('distributionChart').getContext('2d');
    
    if (distributionChart) {
        distributionChart.destroy();
    }

    const classNames = Object.keys(stats.class_distribution);
    const classCounts = Object.values(stats.class_distribution);

    distributionChart = new Chart(distributionCtx, {
        type: 'doughnut',
        data: {
            labels: classNames,
            datasets: [{
                data: classCounts,
                backgroundColor: [
                    '#ef4444',  // Vermelho para COVID-19
                    '#fbbf24',  // Amarelo para Pneumonia Viral
                    '#f87171',  // Vermelho claro para Pneumonia Bacteriana
                    '#10b981'   // Verde para Normal
                ],
                borderColor: '#ffffff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        font: { size: 12 },
                        padding: 15
                    }
                }
            }
        }
    });

    // Gráfico de Confiança
    const confidenceCtx = document.getElementById('confidenceChart').getContext('2d');
    
    if (confidenceChart) {
        confidenceChart.destroy();
    }

    const predictions = stats.predictions_history || [];
    const confidenceValues = predictions.map(p => p.confidence);
    const labels = predictions.map((p, i) => `#${i + 1}`);

    confidenceChart = new Chart(confidenceCtx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Confiança (%)',
                data: confidenceValues,
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#2563eb',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        font: { size: 12 }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

function updateHistory(stats) {
    const historyTable = document.getElementById('historyTable');
    const predictions = stats.predictions_history || [];

    if (predictions.length === 0) {
        historyTable.innerHTML = '<p>Nenhuma predição realizada ainda.</p>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>#</th>
                    <th>Classificação</th>
                    <th>Confiança</th>
                    <th>Data/Hora</th>
                </tr>
            </thead>
            <tbody>
    `;

    predictions.reverse().forEach((pred, index) => {
        const date = new Date(pred.timestamp);
        const formattedDate = date.toLocaleString('pt-BR');
        let badgeClass = 'normal';
        if (pred.class === 'COVID-19') badgeClass = 'covid19';
        else if (pred.class === 'Pneumonia Viral') badgeClass = 'viral';
        else if (pred.class === 'Pneumonia Bacteriana / Lung Opacity') badgeClass = 'bacterial';
        else if (pred.class === 'Normal') badgeClass = 'normal';

        html += `
            <tr>
                <td>${index + 1}</td>
                <td><span class="class-badge ${badgeClass}">${pred.class}</span></td>
                <td>${pred.confidence}%</td>
                <td>${formattedDate}</td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    historyTable.innerHTML = html;
}

function updateModelInfo(modelInfo) {
    const modelInfoDiv = document.getElementById('modelInfo');
    
    const classes = modelInfo.classes ? modelInfo.classes.join(', ') : 'N/A';
    const inputSize = modelInfo.input_size ? modelInfo.input_size.join('x') : 'N/A';

    modelInfoDiv.innerHTML = `
        <p><strong>Classes:</strong> ${classes}</p>
        <p><strong>Tamanho de entrada:</strong> ${inputSize} pixels</p>
        <p><strong>Total de predições:</strong> ${modelInfo.predictions_count || 0}</p>
        <p><strong>Caminho do modelo:</strong> ${modelInfo.model_path || 'N/A'}</p>
    `;
}

function getMockStatistics() {
    // Dados mock para demonstração
    // Em produção, isso viria de um endpoint real
    return {
        total_predictions: 5,
        class_distribution: {
            'COVID-19': 1,
            'Pneumonia Viral': 1,
            'Pneumonia Bacteriana / Lung Opacity': 1,
            'Normal': 2
        },
        average_confidence: 92.5,
        predictions_history: [
            {
                class: 'Normal',
                confidence: 95.2,
                timestamp: new Date(Date.now() - 5 * 60000).toISOString()
            },
            {
                class: 'Pneumonia Viral',
                confidence: 88.3,
                timestamp: new Date(Date.now() - 10 * 60000).toISOString()
            },
            {
                class: 'Normal',
                confidence: 93.1,
                timestamp: new Date(Date.now() - 15 * 60000).toISOString()
            },
            {
                class: 'COVID-19',
                confidence: 91.7,
                timestamp: new Date(Date.now() - 20 * 60000).toISOString()
            },
            {
                class: 'Pneumonia Bacteriana / Lung Opacity',
                confidence: 90.4,
                timestamp: new Date(Date.now() - 25 * 60000).toISOString()
            }
        ]
    };
}

function showLoading() {
    loadingSpinner.style.display = 'flex';
    dashboardContent.style.display = 'none';
    emptyState.style.display = 'none';
    errorState.style.display = 'none';
}

function showContent() {
    loadingSpinner.style.display = 'none';
    dashboardContent.style.display = 'block';
    emptyState.style.display = 'none';
    errorState.style.display = 'none';
}

function showEmpty() {
    loadingSpinner.style.display = 'none';
    dashboardContent.style.display = 'none';
    emptyState.style.display = 'block';
    errorState.style.display = 'none';
}

function showError() {
    loadingSpinner.style.display = 'none';
    dashboardContent.style.display = 'none';
    emptyState.style.display = 'none';
    errorState.style.display = 'block';
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', loadDashboard);
console.log('✓ Script dashboard.js carregado');
