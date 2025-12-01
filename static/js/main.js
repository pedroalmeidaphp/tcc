// ===== ELEMENTOS DO DOM =====
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const previewContainer = document.getElementById('previewContainer');
const previewImage = document.getElementById('previewImage');
const analyzeBtn = document.getElementById('analyzeBtn');
const clearBtn = document.getElementById('clearBtn');
const resultSection = document.getElementById('resultSection');
const errorSection = document.getElementById('errorSection');
const newAnalysisBtn = document.getElementById('newAnalysisBtn');
const closeErrorBtn = document.getElementById('closeErrorBtn');

// ===== VARIÁVEIS DE ESTADO =====
let selectedFile = null;

// ===== EVENT LISTENERS =====

// Upload area - Click
uploadArea.addEventListener('click', () => fileInput.click());

// Upload area - Drag and drop
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFileSelect(files[0]);
    }
});

// File input change
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0]);
    }
});

// Botões
analyzeBtn.addEventListener('click', analyzeImage);
clearBtn.addEventListener('click', clearSelection);
newAnalysisBtn.addEventListener('click', resetForm);
closeErrorBtn.addEventListener('click', () => {
    errorSection.style.display = 'none';
});

// ===== FUNÇÕES =====

function handleFileSelect(file) {
    // Validar tipo de arquivo
    const allowedTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/bmp'];
    if (!allowedTypes.includes(file.type)) {
        showError('Tipo de arquivo não permitido. Use: PNG, JPG, JPEG, GIF ou BMP');
        return;
    }

    // Validar tamanho
    const maxSize = 16 * 1024 * 1024; // 16 MB
    if (file.size > maxSize) {
        showError('Arquivo muito grande. Máximo: 16 MB');
        return;
    }

    selectedFile = file;
    
    // Mostrar preview
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImage.src = e.target.result;
        previewContainer.style.display = 'flex';
        uploadArea.style.display = 'none';
        analyzeBtn.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

function clearSelection() {
    selectedFile = null;
    fileInput.value = '';
    previewContainer.style.display = 'none';
    uploadArea.style.display = 'block';
    analyzeBtn.style.display = 'none';
    resultSection.style.display = 'none';
    errorSection.style.display = 'none';
}

function resetForm() {
    clearSelection();
    resultSection.style.display = 'none';
}

async function analyzeImage() {
    if (!selectedFile) {
        showError('Selecione uma imagem primeiro');
        return;
    }

    // Desabilitar botão e mostrar loading
    analyzeBtn.disabled = true;
    const btnText = document.getElementById('btnText');
    const btnSpinner = document.getElementById('btnSpinner');
    btnText.style.display = 'none';
    btnSpinner.style.display = 'inline';

    try {
        // Criar FormData
        const formData = new FormData();
        formData.append('file', selectedFile);

        // Fazer requisição
        const response = await fetch('/api/predict', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            showError(data.error || 'Erro ao analisar imagem');
            return;
        }

        // Mostrar resultado
        displayResult(data);
        resultSection.style.display = 'block';
        errorSection.style.display = 'none';

    } catch (error) {
        console.error('Erro:', error);
        showError('Erro ao conectar com o servidor');
    } finally {
        // Reabilitar botão
        analyzeBtn.disabled = false;
        btnText.style.display = 'inline';
        btnSpinner.style.display = 'none';
    }
}

function displayResult(data) {
    // Imagem
    document.getElementById('resultImage').src = data.image_path;

    // Classificação
    const classElement = document.getElementById('resultClass');
    classElement.textContent = data.class;
    classElement.className = `value class-${data.class.toLowerCase().replace(' ', '-')}`;

    // Confiança
    const confidence = data.confidence;
    document.getElementById('confidenceValue').textContent = `${confidence}%`;
    document.getElementById('confidenceBar').style.width = `${confidence}%`;

    // Probabilidades
    const probContainer = document.getElementById('probabilitiesContainer');
    probContainer.innerHTML = '';
    
    for (const [className, prob] of Object.entries(data.probabilities)) {
        const item = document.createElement('div');
        item.className = 'probability-item';
        item.innerHTML = `
            <span class="probability-label">${className}</span>
            <span class="probability-value">${prob}%</span>
        `;
        probContainer.appendChild(item);
    }

    // Timestamp
    const date = new Date(data.timestamp);
    const formattedDate = date.toLocaleString('pt-BR');
    document.getElementById('resultTimestamp').textContent = formattedDate;
}

function showError(message) {
    document.getElementById('errorMessage').textContent = message;
    errorSection.style.display = 'block';
    resultSection.style.display = 'none';
}

// ===== INICIALIZAÇÃO =====
console.log('✓ Script main.js carregado');
