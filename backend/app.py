"""
HydroElite Coaching - Flask Backend API
Production-ready API for managing swimming sessions, galas, and products
"""
import os
import bcrypt
from datetime import datetime, timedelta
from functools import wraps

from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager, create_access_token, jwt_required, 
    get_jwt_identity, verify_jwt_in_request
)
import cloudinary
import cloudinary.uploader
from dotenv import load_dotenv

from whatsapp_engine import WhatsAppEngine

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Configuration - Use consistent secret keys
app.config['SECRET_KEY'] = os.getenv('FLASK_SECRET_KEY', 'hydroelite-secret-key-2024')
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///hydroelite.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
# JWT must use the same secret as Flask for consistency
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY') or os.getenv('FLASK_SECRET_KEY') or 'hydroelite-secret-key-2024'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)

print(f"[Config] JWT_SECRET_KEY set: {app.config['JWT_SECRET_KEY'][:20]}...")

# Initialize extensions
db = SQLAlchemy(app)
jwt = JWTManager(app)
# CORS - Allow all localhost ports for development
CORS(app, resources={
    r"/api/*": {
        "origins": "*",
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Authorization", "Content-Type"]
    }
})

# Configure Cloudinary
cloudinary.config(
    cloud_name=os.getenv('CLOUDINARY_CLOUD_NAME'),
    api_key=os.getenv('CLOUDINARY_API_KEY'),
    api_secret=os.getenv('CLOUDINARY_API_SECRET'),
    secure=True
)

# Initialize WhatsApp Engine
whatsapp_engine = WhatsAppEngine(
    coach_number=os.getenv('COACH_WHATSAPP_NUMBER', '254712345678')
)


# ============================================
# DATABASE MODELS
# ============================================

class Admin(db.Model):
    """Admin user model for secure authentication."""
    __tablename__ = 'admins'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime, nullable=True)
    
    def set_password(self, password: str):
        """Hash and set the admin password."""
        self.password_hash = bcrypt.hashpw(
            password.encode('utf-8'), 
            bcrypt.gensalt(rounds=12)
        ).decode('utf-8')
    
    def check_password(self, password: str) -> bool:
        """Verify the provided password against the hash."""
        return bcrypt.checkpw(
            password.encode('utf-8'),
            self.password_hash.encode('utf-8')
        )
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None
        }


class Session(db.Model):
    """Swimming session/class model."""
    __tablename__ = 'sessions'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    level = db.Column(db.String(50), nullable=False)  # Beginner, Intermediate, Advanced
    description = db.Column(db.Text, nullable=True)
    price = db.Column(db.Float, nullable=False)
    duration_minutes = db.Column(db.Integer, default=60)
    max_participants = db.Column(db.Integer, default=10)
    schedule = db.Column(db.String(200), nullable=False)  # e.g., "Mon, Wed, Fri 6:00 AM"
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'level': self.level,
            'description': self.description,
            'price': self.price,
            'duration_minutes': self.duration_minutes,
            'max_participants': self.max_participants,
            'schedule': self.schedule,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'whatsapp_booking_link': whatsapp_engine.generate_booking_link(
                session_name=self.name,
                session_level=self.level,
                session_price=self.price
            )
        }


class Gala(db.Model):
    """Swimming gala/competition model."""
    __tablename__ = 'galas'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    date = db.Column(db.Date, nullable=False)
    time = db.Column(db.String(50), nullable=True)
    venue = db.Column(db.String(200), nullable=False)
    google_maps_link = db.Column(db.String(500), nullable=True)
    entry_fee = db.Column(db.Float, default=0.0)
    registration_deadline = db.Column(db.Date, nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'date': self.date.isoformat() if self.date else None,
            'time': self.time,
            'venue': self.venue,
            'google_maps_link': self.google_maps_link,
            'entry_fee': self.entry_fee,
            'registration_deadline': self.registration_deadline.isoformat() if self.registration_deadline else None,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'whatsapp_inquiry_link': whatsapp_engine.generate_gala_inquiry_link(
                gala_name=self.name,
                gala_date=self.date.strftime('%B %d, %Y') if self.date else 'TBD'
            )
        }


class Product(db.Model):
    """Swim gear product model."""
    __tablename__ = 'products'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    price = db.Column(db.Float, nullable=False)
    image_url = db.Column(db.String(500), nullable=True)
    cloudinary_public_id = db.Column(db.String(200), nullable=True)
    category = db.Column(db.String(50), default='General')  # Goggles, Caps, Suits, etc.
    stock_quantity = db.Column(db.Integer, default=0)
    is_available = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'price': self.price,
            'image_url': self.image_url,
            'category': self.category,
            'stock_quantity': self.stock_quantity,
            'is_available': self.is_available,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'whatsapp_purchase_link': whatsapp_engine.generate_purchase_link(
                product_name=self.name,
                product_price=self.price
            )
        }


# ============================================
# HELPER FUNCTIONS
# ============================================

def create_default_admin():
    """Create default admin if none exists."""
    if not Admin.query.first():
        admin = Admin(username=os.getenv('ADMIN_USERNAME', 'admin'))
        admin.set_password(os.getenv('ADMIN_PASSWORD', 'hydroelite2024'))
        db.session.add(admin)
        db.session.commit()
        print("[OK] Default admin created successfully")


def upload_image_to_cloudinary(file, folder='hydroelite'):
    """
    Upload an image to Cloudinary.
    
    Args:
        file: File object from request
        folder: Cloudinary folder name
        
    Returns:
        dict with secure_url and public_id or None if failed
    """
    try:
        result = cloudinary.uploader.upload(
            file,
            folder=folder,
            resource_type='image',
            transformation=[
                {'width': 800, 'height': 800, 'crop': 'limit'},
                {'quality': 'auto:good'}
            ]
        )
        return {
            'secure_url': result['secure_url'],
            'public_id': result['public_id']
        }
    except Exception as e:
        print(f"Cloudinary upload error: {str(e)}")
        return None


def delete_image_from_cloudinary(public_id):
    """Delete an image from Cloudinary by public_id."""
    try:
        if public_id:
            cloudinary.uploader.destroy(public_id)
        return True
    except Exception as e:
        print(f"Cloudinary delete error: {str(e)}")
        return False


# ============================================
# AUTHENTICATION ROUTES
# ============================================

@app.route('/api/auth/login', methods=['POST'])
def login():
    """Admin login endpoint."""
    data = request.get_json()
    
    if not data or not data.get('username') or not data.get('password'):
        return jsonify({'error': 'Username and password required'}), 400
    
    admin = Admin.query.filter_by(username=data['username']).first()
    
    if not admin or not admin.check_password(data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    # Update last login
    admin.last_login = datetime.utcnow()
    db.session.commit()
    
    # Create access token - identity must be a string
    access_token = create_access_token(
        identity=str(admin.id),
        additional_claims={'username': admin.username}
    )
    
    return jsonify({
        'access_token': access_token,
        'admin': admin.to_dict()
    }), 200


@app.route('/api/auth/me', methods=['GET'])
@jwt_required()
def get_current_admin():
    """Get current authenticated admin."""
    admin_id = int(get_jwt_identity())
    admin = Admin.query.get(admin_id)
    
    if not admin:
        return jsonify({'error': 'Admin not found'}), 404
    
    return jsonify({'admin': admin.to_dict()}), 200


@app.route('/api/auth/change-password', methods=['PUT'])
@jwt_required()
def change_password():
    """Change admin password."""
    admin_id = int(get_jwt_identity())
    admin = Admin.query.get(admin_id)
    
    if not admin:
        return jsonify({'error': 'Admin not found'}), 404
    
    data = request.get_json()
    
    if not data or not data.get('current_password') or not data.get('new_password'):
        return jsonify({'error': 'Current password and new password required'}), 400
    
    if not admin.check_password(data['current_password']):
        return jsonify({'error': 'Current password is incorrect'}), 401
    
    if len(data['new_password']) < 6:
        return jsonify({'error': 'New password must be at least 6 characters'}), 400
    
    admin.set_password(data['new_password'])
    db.session.commit()
    
    return jsonify({'message': 'Password changed successfully'}), 200


# ============================================
# SESSION ROUTES
# ============================================

@app.route('/api/sessions', methods=['GET'])
def get_sessions():
    """Get all sessions (public endpoint)."""
    sessions = Session.query.filter_by(is_active=True).all()
    return jsonify({'sessions': [s.to_dict() for s in sessions]}), 200


@app.route('/api/sessions/all', methods=['GET'])
@jwt_required()
def get_all_sessions():
    """Get all sessions including inactive (admin only)."""
    sessions = Session.query.all()
    return jsonify({'sessions': [s.to_dict() for s in sessions]}), 200


@app.route('/api/sessions/<int:session_id>', methods=['GET'])
def get_session(session_id):
    """Get a single session by ID."""
    session = Session.query.get_or_404(session_id)
    return jsonify({'session': session.to_dict()}), 200


@app.route('/api/sessions', methods=['POST'])
@jwt_required()
def create_session():
    """Create a new session (admin only)."""
    data = request.get_json()
    
    # Validation
    required_fields = ['name', 'level', 'price', 'schedule']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'error': f'{field.capitalize()} is required'}), 400
    
    try:
        new_session = Session(
            name=data['name'],
            level=data['level'],
            description=data.get('description', ''),
            price=float(data['price']),
            duration_minutes=data.get('duration_minutes', 60),
            max_participants=data.get('max_participants', 10),
            schedule=data['schedule'],
            is_active=data.get('is_active', True)
        )
        
        db.session.add(new_session)
        db.session.commit()
        
        return jsonify({
            'message': 'Session created successfully',
            'session': new_session.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to create session: {str(e)}'}), 500


@app.route('/api/sessions/<int:session_id>', methods=['PUT'])
@jwt_required()
def update_session(session_id):
    """Update a session (admin only)."""
    session = Session.query.get_or_404(session_id)
    data = request.get_json()
    
    try:
        session.name = data.get('name', session.name)
        session.level = data.get('level', session.level)
        session.description = data.get('description', session.description)
        session.price = float(data.get('price', session.price))
        session.duration_minutes = data.get('duration_minutes', session.duration_minutes)
        session.max_participants = data.get('max_participants', session.max_participants)
        session.schedule = data.get('schedule', session.schedule)
        session.is_active = data.get('is_active', session.is_active)
        session.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Session updated successfully',
            'session': session.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to update session: {str(e)}'}), 500


@app.route('/api/sessions/<int:session_id>', methods=['DELETE'])
@jwt_required()
def delete_session(session_id):
    """Delete a session (admin only)."""
    session = Session.query.get_or_404(session_id)
    
    try:
        db.session.delete(session)
        db.session.commit()
        return jsonify({'message': 'Session deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to delete session: {str(e)}'}), 500


# ============================================
# GALA ROUTES
# ============================================

@app.route('/api/galas', methods=['GET'])
def get_galas():
    """Get all active galas (public endpoint)."""
    galas = Gala.query.filter_by(is_active=True).order_by(Gala.date.asc()).all()
    return jsonify({'galas': [g.to_dict() for g in galas]}), 200


@app.route('/api/galas/all', methods=['GET'])
@jwt_required()
def get_all_galas():
    """Get all galas including inactive (admin only)."""
    galas = Gala.query.order_by(Gala.date.asc()).all()
    return jsonify({'galas': [g.to_dict() for g in galas]}), 200


@app.route('/api/galas/<int:gala_id>', methods=['GET'])
def get_gala(gala_id):
    """Get a single gala by ID."""
    gala = Gala.query.get_or_404(gala_id)
    return jsonify({'gala': gala.to_dict()}), 200


@app.route('/api/galas', methods=['POST'])
@jwt_required()
def create_gala():
    """Create a new gala (admin only)."""
    data = request.get_json()
    
    # Validation
    required_fields = ['name', 'date', 'venue']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'error': f'{field.capitalize()} is required'}), 400
    
    try:
        new_gala = Gala(
            name=data['name'],
            description=data.get('description', ''),
            date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
            time=data.get('time', ''),
            venue=data['venue'],
            google_maps_link=data.get('google_maps_link', ''),
            entry_fee=float(data.get('entry_fee', 0)),
            registration_deadline=datetime.strptime(data['registration_deadline'], '%Y-%m-%d').date() if data.get('registration_deadline') else None,
            is_active=data.get('is_active', True)
        )
        
        db.session.add(new_gala)
        db.session.commit()
        
        return jsonify({
            'message': 'Gala created successfully',
            'gala': new_gala.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to create gala: {str(e)}'}), 500


@app.route('/api/galas/<int:gala_id>', methods=['PUT'])
@jwt_required()
def update_gala(gala_id):
    """Update a gala (admin only)."""
    gala = Gala.query.get_or_404(gala_id)
    data = request.get_json()
    
    try:
        gala.name = data.get('name', gala.name)
        gala.description = data.get('description', gala.description)
        if data.get('date'):
            gala.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        gala.time = data.get('time', gala.time)
        gala.venue = data.get('venue', gala.venue)
        gala.google_maps_link = data.get('google_maps_link', gala.google_maps_link)
        gala.entry_fee = float(data.get('entry_fee', gala.entry_fee))
        if data.get('registration_deadline'):
            gala.registration_deadline = datetime.strptime(data['registration_deadline'], '%Y-%m-%d').date()
        gala.is_active = data.get('is_active', gala.is_active)
        gala.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Gala updated successfully',
            'gala': gala.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to update gala: {str(e)}'}), 500


@app.route('/api/galas/<int:gala_id>', methods=['DELETE'])
@jwt_required()
def delete_gala(gala_id):
    """Delete a gala (admin only)."""
    gala = Gala.query.get_or_404(gala_id)
    
    try:
        db.session.delete(gala)
        db.session.commit()
        return jsonify({'message': 'Gala deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to delete gala: {str(e)}'}), 500


# ============================================
# PRODUCT ROUTES
# ============================================

@app.route('/api/products', methods=['GET'])
def get_products():
    """Get all available products (public endpoint)."""
    products = Product.query.filter_by(is_available=True).all()
    return jsonify({'products': [p.to_dict() for p in products]}), 200


@app.route('/api/products/all', methods=['GET'])
@jwt_required()
def get_all_products():
    """Get all products including unavailable (admin only)."""
    products = Product.query.all()
    return jsonify({'products': [p.to_dict() for p in products]}), 200


@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    """Get a single product by ID."""
    product = Product.query.get_or_404(product_id)
    return jsonify({'product': product.to_dict()}), 200


@app.route('/api/products', methods=['POST'])
@jwt_required()
def create_product():
    """Create a new product with optional image upload (admin only)."""
    # Handle multipart form data (with file upload)
    if request.content_type and 'multipart/form-data' in request.content_type:
        name = request.form.get('name')
        description = request.form.get('description', '')
        price = request.form.get('price')
        category = request.form.get('category', 'General')
        stock_quantity = request.form.get('stock_quantity', 0)
        is_available = request.form.get('is_available', 'true').lower() == 'true'
        
        if not name or not price:
            return jsonify({'error': 'Name and price are required'}), 400
        
        image_url = None
        cloudinary_public_id = None
        
        # Handle image upload if provided
        if 'image' in request.files:
            file = request.files['image']
            if file.filename:
                upload_result = upload_image_to_cloudinary(file, folder='hydroelite/products')
                if upload_result:
                    image_url = upload_result['secure_url']
                    cloudinary_public_id = upload_result['public_id']
        
        try:
            new_product = Product(
                name=name,
                description=description,
                price=float(price),
                image_url=image_url,
                cloudinary_public_id=cloudinary_public_id,
                category=category,
                stock_quantity=int(stock_quantity),
                is_available=is_available
            )
            
            db.session.add(new_product)
            db.session.commit()
            
            return jsonify({
                'message': 'Product created successfully',
                'product': new_product.to_dict()
            }), 201
            
        except Exception as e:
            db.session.rollback()
            return jsonify({'error': f'Failed to create product: {str(e)}'}), 500
    
    # Handle JSON data (without image)
    else:
        data = request.get_json()
        
        if not data or not data.get('name') or not data.get('price'):
            return jsonify({'error': 'Name and price are required'}), 400
        
        try:
            new_product = Product(
                name=data['name'],
                description=data.get('description', ''),
                price=float(data['price']),
                image_url=data.get('image_url'),
                category=data.get('category', 'General'),
                stock_quantity=data.get('stock_quantity', 0),
                is_available=data.get('is_available', True)
            )
            
            db.session.add(new_product)
            db.session.commit()
            
            return jsonify({
                'message': 'Product created successfully',
                'product': new_product.to_dict()
            }), 201
            
        except Exception as e:
            db.session.rollback()
            return jsonify({'error': f'Failed to create product: {str(e)}'}), 500


@app.route('/api/products/<int:product_id>', methods=['PUT'])
@jwt_required()
def update_product(product_id):
    """Update a product with optional image upload (admin only)."""
    product = Product.query.get_or_404(product_id)
    
    # Handle multipart form data (with file upload)
    if request.content_type and 'multipart/form-data' in request.content_type:
        product.name = request.form.get('name', product.name)
        product.description = request.form.get('description', product.description)
        if request.form.get('price'):
            product.price = float(request.form.get('price'))
        product.category = request.form.get('category', product.category)
        if request.form.get('stock_quantity'):
            product.stock_quantity = int(request.form.get('stock_quantity'))
        product.is_available = request.form.get('is_available', str(product.is_available)).lower() == 'true'
        
        # Handle new image upload
        if 'image' in request.files:
            file = request.files['image']
            if file.filename:
                # Delete old image from Cloudinary
                if product.cloudinary_public_id:
                    delete_image_from_cloudinary(product.cloudinary_public_id)
                
                # Upload new image
                upload_result = upload_image_to_cloudinary(file, folder='hydroelite/products')
                if upload_result:
                    product.image_url = upload_result['secure_url']
                    product.cloudinary_public_id = upload_result['public_id']
    
    # Handle JSON data (without image)
    else:
        data = request.get_json()
        
        product.name = data.get('name', product.name)
        product.description = data.get('description', product.description)
        if data.get('price') is not None:
            product.price = float(data['price'])
        product.category = data.get('category', product.category)
        if data.get('stock_quantity') is not None:
            product.stock_quantity = int(data['stock_quantity'])
        product.is_available = data.get('is_available', product.is_available)
        if data.get('image_url'):
            product.image_url = data['image_url']
    
    product.updated_at = datetime.utcnow()
    
    try:
        db.session.commit()
        return jsonify({
            'message': 'Product updated successfully',
            'product': product.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to update product: {str(e)}'}), 500


@app.route('/api/products/<int:product_id>', methods=['DELETE'])
@jwt_required()
def delete_product(product_id):
    """Delete a product and its image from Cloudinary (admin only)."""
    product = Product.query.get_or_404(product_id)
    
    try:
        # Delete image from Cloudinary if exists
        if product.cloudinary_public_id:
            delete_image_from_cloudinary(product.cloudinary_public_id)
        
        db.session.delete(product)
        db.session.commit()
        return jsonify({'message': 'Product deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to delete product: {str(e)}'}), 500


@app.route('/api/upload-image', methods=['POST'])
@jwt_required()
def upload_image():
    """Standalone image upload endpoint (admin only)."""
    if 'image' not in request.files:
        return jsonify({'error': 'No image file provided'}), 400
    
    file = request.files['image']
    if not file.filename:
        return jsonify({'error': 'No file selected'}), 400
    
    folder = request.form.get('folder', 'hydroelite')
    upload_result = upload_image_to_cloudinary(file, folder=folder)
    
    if upload_result:
        return jsonify({
            'message': 'Image uploaded successfully',
            'image_url': upload_result['secure_url'],
            'public_id': upload_result['public_id']
        }), 200
    else:
        return jsonify({'error': 'Failed to upload image'}), 500


# ============================================
# WHATSAPP LINK GENERATOR
# ============================================

@app.route('/api/whatsapp/session/<int:session_id>', methods=['GET'])
def get_session_whatsapp_link(session_id):
    """Get WhatsApp booking link for a session."""
    session = Session.query.get_or_404(session_id)
    
    customer_name = request.args.get('customer_name')
    customer_phone = request.args.get('customer_phone')
    
    link = whatsapp_engine.generate_booking_link(
        session_name=session.name,
        session_level=session.level,
        session_price=session.price,
        customer_name=customer_name,
        customer_phone=customer_phone
    )
    
    return jsonify({'whatsapp_link': link}), 200


@app.route('/api/whatsapp/product/<int:product_id>', methods=['GET'])
def get_product_whatsapp_link(product_id):
    """Get WhatsApp purchase link for a product."""
    product = Product.query.get_or_404(product_id)
    
    quantity = int(request.args.get('quantity', 1))
    customer_name = request.args.get('customer_name')
    customer_phone = request.args.get('customer_phone')
    
    link = whatsapp_engine.generate_purchase_link(
        product_name=product.name,
        product_price=product.price,
        quantity=quantity,
        customer_name=customer_name,
        customer_phone=customer_phone
    )
    
    return jsonify({'whatsapp_link': link}), 200


@app.route('/api/whatsapp/gala/<int:gala_id>', methods=['GET'])
def get_gala_whatsapp_link(gala_id):
    """Get WhatsApp inquiry link for a gala."""
    gala = Gala.query.get_or_404(gala_id)
    
    customer_name = request.args.get('customer_name')
    customer_phone = request.args.get('customer_phone')
    
    link = whatsapp_engine.generate_gala_inquiry_link(
        gala_name=gala.name,
        gala_date=gala.date.strftime('%B %d, %Y') if gala.date else 'TBD',
        customer_name=customer_name,
        customer_phone=customer_phone
    )
    
    return jsonify({'whatsapp_link': link}), 200


# ============================================
# HEALTH CHECK & ROOT
# ============================================

@app.route('/', methods=['GET'])
def root():
    """Root endpoint - API info."""
    return jsonify({
        'name': 'HydroElite Coaching API',
        'version': '1.0.0',
        'status': 'running',
        'endpoints': {
            'auth': ['/api/auth/login', '/api/auth/me', '/api/auth/change-password'],
            'sessions': ['/api/sessions', '/api/sessions/<id>'],
            'galas': ['/api/galas', '/api/galas/<id>'],
            'products': ['/api/products', '/api/products/<id>'],
            'whatsapp': ['/api/whatsapp/session/<id>', '/api/whatsapp/product/<id>', '/api/whatsapp/gala/<id>']
        }
    }), 200


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat(),
        'database': 'connected' if db.session.execute(db.text('SELECT 1')) else 'disconnected'
    }), 200


# ============================================
# JWT ERROR HANDLERS
# ============================================

@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    return jsonify({'error': 'Token has expired', 'code': 'token_expired'}), 401

@jwt.invalid_token_loader
def invalid_token_callback(error):
    print(f'[JWT] Invalid token error: {error}')
    return jsonify({'error': 'Invalid token', 'code': 'invalid_token', 'details': str(error)}), 422

@app.route('/api/auth/verify', methods=['GET'])
@jwt_required()
def verify_token():
    """Verify if the current token is valid."""
    current_user = get_jwt_identity()
    return jsonify({'valid': True, 'user': current_user}), 200

@jwt.unauthorized_loader
def missing_token_callback(error):
    return jsonify({'error': 'Authorization token required', 'code': 'authorization_required', 'details': str(error)}), 401

# ============================================
# ERROR HANDLERS
# ============================================

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Resource not found'}), 404


@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return jsonify({'error': 'Internal server error'}), 500


# ============================================
# APPLICATION STARTUP
# ============================================

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        create_default_admin()
        print("[HYDROELITE] Coaching API")
        print("[OK] Database initialized")
        print("[OK] Tables created")
        print("[START] Server starting on http://localhost:5000")
    
    app.run(host='0.0.0.0', port=5000, debug=os.getenv('FLASK_DEBUG', 'True').lower() == 'true')
