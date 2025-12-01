# 🫁 Classificador de Pulmão - IA

Uma aplicação web Flask que utiliza um modelo de IA para classificar imagens de pulmão como saudáveis ou doentes, com dashboard de análise e métricas de acurácia.

## 📋 Requisitos

- Python 3.8+
- pip (gerenciador de pacotes Python)
- Arquivo do modelo: `best_model.h5`

## 🚀 Instalação

### 1. Clonar ou descarregar o projeto

```bash
cd flask_lung_classifier
```

### 2. Criar ambiente virtual (recomendado)

```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

### 3. Instalar dependências

```bash
pip install -r requirements.txt
```

### 4. Adicionar o modelo

Coloque o arquivo `best_model.h5` na pasta:
```
flask_lung_classifier/models/best_model.h5
```

## 🎯 Como usar

### Iniciar a aplicação

```bash
python app.py
```

A aplicação estará disponível em: `http://localhost:5000`

### Funcionalidades

1. **Upload de Imagem**: Envie uma imagem de raio-X de pulmão
2. **Análise**: O modelo classifica como "Saudável" ou "Doente"
3. **Resultado**: Visualize a classificação, confiança e probabilidades
4. **Dashboard**: Veja estatísticas e histórico de análises

## 📁 Estrutura do Projeto

```
flask_lung_classifier/
├── app.py                 # Arquivo principal da aplicação
├── config.py             # Configurações
├── requirements.txt      # Dependências Python
├── README.md            # Este arquivo
├── app/
│   ├── __init__.py
│   ├── routes.py        # Rotas Flask
│   ├── model_handler.py # Manipulador do modelo de IA
│   └── utils.py         # Funções utilitárias
├── models/
│   └── best_model.h5    # Modelo de IA (adicione aqui)
├── templates/
│   ├── index.html       # Página principal
│   └── dashboard.html   # Dashboard
└── static/
    ├── css/
    │   └── style.css    # Estilos CSS
    └── js/
        ├── main.js      # Script da página principal
        └── dashboard.js # Script do dashboard
```

## 🔧 Configuração

Edite `config.py` para personalizar:

- `IMG_SIZE`: Tamanho das imagens (padrão: 224x224)
- `MAX_CONTENT_LENGTH`: Tamanho máximo de upload (padrão: 16 MB)
- `ALLOWED_EXTENSIONS`: Tipos de arquivo permitidos

## 📊 API Endpoints

### POST `/api/predict`
Faz predição em uma imagem enviada.

**Request:**
```
Content-Type: multipart/form-data
file: <arquivo de imagem>
```

**Response:**
```json
{
  "success": true,
  "class": "Saudável",
  "confidence": 95.2,
  "probabilities": {
    "Saudável": 95.2,
    "Doente": 4.8
  },
  "timestamp": "2024-01-15T10:30:00",
  "image_path": "/static/uploads/image.jpg"
}
```

### GET `/api/model-info`
Retorna informações sobre o modelo carregado.

**Response:**
```json
{
  "loaded": true,
  "classes": ["Saudável", "Doente"],
  "input_size": [224, 224],
  "predictions_count": 5
}
```

### GET `/api/health`
Verifica a saúde da aplicação.

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true
}
```

## 🎨 Personalização

### Alterar classes do modelo

Edite `app/model_handler.py`:
```python
self.class_names = ['Classe1', 'Classe2']
```

### Alterar tamanho de entrada

Edite `config.py`:
```python
IMG_SIZE = (256, 256)  # Ajuste conforme seu modelo
```

## 🐛 Troubleshooting

### Erro: "Modelo não carregado"
- Verifique se `best_model.h5` está em `models/`
- Verifique o caminho em `config.py`

### Erro: "Tipo de arquivo não permitido"
- Use formatos: PNG, JPG, JPEG, GIF ou BMP
- Ajuste `ALLOWED_EXTENSIONS` em `config.py` se necessário

### Erro: "Arquivo muito grande"
- Máximo: 16 MB (ajustável em `config.py`)

## 📈 Melhorias Futuras

- [ ] Banco de dados para persistência de histórico
- [ ] Autenticação de usuários
- [ ] Exportar relatórios em PDF
- [ ] Integração com câmera
- [ ] Análise em tempo real
- [ ] Suporte a múltiplos modelos

## 📝 Licença

Este projeto é fornecido como está para fins educacionais e de pesquisa.

## 📧 Suporte

Para dúvidas ou problemas, consulte a documentação do Flask:
- [Flask Documentation](https://flask.palletsprojects.com/)
- [TensorFlow/Keras Documentation](https://www.tensorflow.org/)
