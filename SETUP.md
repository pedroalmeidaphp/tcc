# 🫁 Guia de Setup - Classificador de Pulmão

## 1️⃣ Instalação Inicial

### Pré-requisitos
- Python 3.8 ou superior
- pip (gerenciador de pacotes)

### Passos

```bash
# 1. Navegar para a pasta do projeto
cd flask_lung_classifier

# 2. Criar ambiente virtual
python3 -m venv venv

# 3. Ativar ambiente virtual
# No Linux/macOS:
source venv/bin/activate

# No Windows:
venv\Scripts\activate

# 4. Instalar dependências básicas
pip install Flask Werkzeug Pillow numpy

# 5. Quando tiver o modelo, instale TensorFlow:
pip install tensorflow
```

## 2️⃣ Adicionar o Modelo

1. Coloque o arquivo `best_model.h5` em:
   ```
   flask_lung_classifier/models/best_model.h5
   ```

2. Se o tamanho de entrada for diferente de 224x224, edite `config.py`:
   ```python
   IMG_SIZE = (256, 256)  # Ajuste conforme necessário
   ```

## 3️⃣ Iniciar o Servidor

```bash
# Com ambiente virtual ativado:
python3 app.py
```

O servidor estará disponível em: `http://localhost:5000`

## 4️⃣ Acessar a Aplicação

- **Upload de Imagens**: http://localhost:5000/
- **Dashboard**: http://localhost:5000/dashboard
- **API Health Check**: http://localhost:5000/api/health

## 5️⃣ Atualizar Métricas do Modelo

Edite `app/model_handler.py` e atualize:

```python
self.model_metrics = {
    'accuracy': 0.95,      # Sua acurácia real
    'precision': 0.94,     # Sua precisão real
    'recall': 0.93,        # Seu recall real
    'f1_score': 0.93,      # Seu F1-score real
    'training_loss': 0.12,
    'validation_loss': 0.15
}
```

## 6️⃣ Parar o Servidor

Pressione `Ctrl+C` no terminal onde o servidor está rodando.

## 📊 Estrutura de Dados

### Classes do Modelo
1. COVID-19
2. Pneumonia Viral
3. Pneumonia Bacteriana / Lung Opacity
4. Normal

### Resolução de Entrada
- 224x224 pixels (ajustável em `config.py`)

## 🔗 API Endpoints

### POST `/api/predict`
Faz predição em uma imagem.

**Request:**
```
Content-Type: multipart/form-data
file: <arquivo de imagem>
```

**Response:**
```json
{
  "success": true,
  "class": "Normal",
  "confidence": 95.2,
  "probabilities": {
    "COVID-19": 2.1,
    "Pneumonia Viral": 1.5,
    "Pneumonia Bacteriana / Lung Opacity": 1.2,
    "Normal": 95.2
  },
  "timestamp": "2024-01-15T10:30:00",
  "image_path": "/static/uploads/image.jpg"
}
```

### GET `/api/model-info`
Retorna informações do modelo.

### GET `/api/health`
Verifica saúde da aplicação.

## 🐛 Troubleshooting

**Erro: "Modelo não carregado"**
- Verifique se `best_model.h5` está em `models/`
- Verifique se TensorFlow está instalado

**Erro: "Tipo de arquivo não permitido"**
- Use formatos: PNG, JPG, JPEG, GIF ou BMP

**Erro: "Arquivo muito grande"**
- Máximo: 16 MB (ajustável em `config.py`)

## 📞 Suporte

Para dúvidas, consulte:
- [Flask Documentation](https://flask.palletsprojects.com/)
- [TensorFlow Documentation](https://www.tensorflow.org/)
