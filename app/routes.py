from flask import Blueprint, render_template, request, jsonify, current_app
from werkzeug.utils import secure_filename
import os
from .model_handler import ModelHandler
from .utils import allowed_file
import json

main_bp = Blueprint('main', __name__)
api_bp = Blueprint('api', __name__)

# Instância global do manipulador de modelo
model_handler = None

def get_model_handler():
    """Obtém ou inicializa o manipulador de modelo"""
    global model_handler
    if model_handler is None:
        model_handler = ModelHandler(current_app.config['MODEL_PATH'], current_app.config['IMG_SIZE'])
    return model_handler

# ===== ROTAS PRINCIPAIS =====

@main_bp.route('/')
def index():
    """Página inicial com interface de upload"""
    return render_template('index.html')

@main_bp.route('/dashboard')
def dashboard():
    """Página do dashboard com resultados"""
    return render_template('dashboard.html')

# ===== ROTAS API =====

@api_bp.route('/predict', methods=['POST'])
def predict():
    """
    Endpoint para fazer predição em uma imagem
    Espera um arquivo de imagem no formulário
    """
    try:
        # Verificar se arquivo foi enviado
        if 'file' not in request.files:
            return jsonify({'error': 'Nenhum arquivo enviado'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'Arquivo não selecionado'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Tipo de arquivo não permitido. Use: PNG, JPG, JPEG, GIF, BMP'}), 400
        
        # Salvar arquivo
        filename = secure_filename(file.filename)
        filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Fazer predição
        handler = get_model_handler()
        result = handler.predict(filepath)
        
        # Adicionar caminho da imagem ao resultado
        result['image_path'] = f"/static/uploads/{filename}"
        
        return jsonify(result), 200
    
    except Exception as e:
        return jsonify({'error': f'Erro ao processar imagem: {str(e)}'}), 500

@api_bp.route('/model-info', methods=['GET'])
def model_info():
    """Retorna informações sobre o modelo"""
    try:
        handler = get_model_handler()
        info = handler.get_model_info()
        return jsonify(info), 200
    except Exception as e:
        return jsonify({'error': f'Erro ao obter informações do modelo: {str(e)}'}), 500

@api_bp.route('/health', methods=['GET'])
def health():
    """Verifica saúde da aplicação e disponibilidade do modelo"""
    try:
        handler = get_model_handler()
        model_loaded = handler.model is not None
        return jsonify({
            'status': 'healthy' if model_loaded else 'unhealthy',
            'model_loaded': model_loaded
        }), 200
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'error': str(e)
        }), 500
