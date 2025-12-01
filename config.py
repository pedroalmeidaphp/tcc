import os
from datetime import timedelta

class Config:
    """Configurações base da aplicação Flask"""
    
    # Configurações Flask
    SECRET_KEY = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')
    DEBUG = os.environ.get('FLASK_ENV') == 'development'
    
    # Configurações de upload
    UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'static', 'uploads')
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB max file size
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp'}
    
    # Configurações do modelo
    MODEL_PATH = os.path.join(os.path.dirname(__file__), 'models', 'best_model.h5')
    IMG_SIZE = (224, 224)  # Tamanho padrão das imagens
    
    # Criar pasta de uploads se não existir
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
