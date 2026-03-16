# HydroElite Coaching - Backend Setup Guide

## Phase 1: Backend & Admin Foundation - Complete ✅

### What Has Been Built

#### 1. Flask API (`app.py`)
- **Authentication**: JWT-based secure login for admin
- **Database Models**:
  - `Admin`: Secure password hashing with bcrypt
  - `Session`: Swimming classes with level, price, schedule
  - `Gala`: Competitive events with Google Maps integration
  - `Product`: Swim gear with Cloudinary image support
- **CRUD Endpoints**: Full Create, Read, Update, Delete for all entities
- **Cloudinary Integration**: Automatic image upload/resize/delete
- **WhatsApp Engine**: Pre-filled message links for bookings and purchases

#### 2. WhatsApp Engine (`whatsapp_engine.py`)
Generates pre-filled WhatsApp links for:
- Session bookings
- Product purchases  
- Gala inquiries
- Custom inquiries

#### 3. Admin Dashboard (`frontend/src/components/AdminDashboard.jsx`)
- **Authentication**: Login/logout with JWT
- **Sessions Tab**: CRUD for swimming classes
- **Galas Tab**: CRUD for competitions
- **Products Tab**: CRUD with image upload preview
- **Dashboard**: Stats overview and quick actions
- **Design**: Tailwind CSS with aquatic cyan/blue theme

---

## Setup Instructions

### Step 1: Activate Virtual Environment

```bash
# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

### Step 2: Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 3: Configure Environment Variables

1. Copy the template file:
```bash
cp .env.template .env
```

2. Edit `.env` with your credentials:

```env
# Flask Configuration
FLASK_SECRET_KEY=your-super-secret-key-here
FLASK_ENV=development
FLASK_DEBUG=True

# Database (SQLite for development)
DATABASE_URL=sqlite:///hydroelite.db

# Cloudinary - Get from https://cloudinary.com/console
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Admin Credentials (change after first login!)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password

# Coach's WhatsApp (Kenya format: 2547XXXXXXXX)
COACH_WHATSAPP_NUMBER=254712345678
```

### Step 4: Run the Backend

```bash
python app.py
```

The API will start at `http://localhost:5000`

---

## API Endpoints Reference

### Authentication
- `POST /api/auth/login` - Admin login
- `GET /api/auth/me` - Get current admin
- `PUT /api/auth/change-password` - Change password

### Sessions (Swimming Classes)
- `GET /api/sessions` - List active sessions (public)
- `GET /api/sessions/all` - List all sessions (admin)
- `GET /api/sessions/<id>` - Get single session
- `POST /api/sessions` - Create session (admin)
- `PUT /api/sessions/<id>` - Update session (admin)
- `DELETE /api/sessions/<id>` - Delete session (admin)

### Galas (Competitions)
- `GET /api/galas` - List active galas (public)
- `GET /api/galas/all` - List all galas (admin)
- `GET /api/galas/<id>` - Get single gala
- `POST /api/galas` - Create gala (admin)
- `PUT /api/galas/<id>` - Update gala (admin)
- `DELETE /api/galas/<id>` - Delete gala (admin)

### Products (Swim Gear)
- `GET /api/products` - List available products (public)
- `GET /api/products/all` - List all products (admin)
- `GET /api/products/<id>` - Get single product
- `POST /api/products` - Create product with image (admin)
- `PUT /api/products/<id>` - Update product with image (admin)
- `DELETE /api/products/<id>` - Delete product (admin)

### WhatsApp Links
- `GET /api/whatsapp/session/<id>` - Get booking link
- `GET /api/whatsapp/product/<id>` - Get purchase link
- `GET /api/whatsapp/gala/<id>` - Get inquiry link

---

## Frontend Setup

### Step 1: Install Tailwind CSS (if not done)

```bash
cd frontend
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### Step 2: Update `tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### Step 3: Update `src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Step 4: Add Admin Route to App.jsx

Update your `frontend/src/App.jsx`:

```jsx
import AdminDashboard from './components/AdminDashboard'

function App() {
  return (
    <div className="App">
      {/* Your main website routes here */}
      <AdminDashboard />
    </div>
  )
}

export default App
```

### Step 5: Run Frontend

```bash
npm run dev
```

---

## Cloudinary Setup (For Image Uploads)

1. Sign up at https://cloudinary.com
2. Go to Dashboard
3. Copy your **Cloud Name**, **API Key**, and **API Secret**
4. Paste them into your `.env` file

Images are automatically:
- Resized to max 800x800px
- Optimized for web
- Stored in `hydroelite/products` folder
- Deleted from Cloudinary when product is deleted

---

## WhatsApp Setup

1. The coach needs WhatsApp Business installed
2. Use the Kenya international format: `2547XXXXXXXX` (no + or 0)
3. Update `COACH_WHATSAPP_NUMBER` in `.env`

The system generates pre-filled messages like:
```
🌊 Hello HydroElite Coaching!

I'm interested in booking a swimming session:
📋 Session: Morning Elite Training
🏊 Level: Advanced
💰 Price: KES 1,500

Please confirm availability. Thank you! 🏊‍♂️
```

---

## Default Admin Credentials

After first run, login with:
- **Username**: `admin` (or what you set in .env)
- **Password**: `hydroelite2024` (or what you set in .env)

⚠️ **Important**: Change the password immediately after first login!

---

## Production Deployment Notes

### Database
Switch from SQLite to MySQL/PostgreSQL:
```env
DATABASE_URL=mysql+pymysql://user:password@localhost/hydroelite
```

### Environment
```env
FLASK_ENV=production
FLASK_DEBUG=False
```

### CORS
Update allowed origins in `app.py`:
```python
CORS(app, resources={
    r"/api/*": {
        "origins": ["https://yourdomain.com"],
        ...
    }
})
```

---

## File Structure

```
backend/
├── app.py                  # Main Flask application
├── whatsapp_engine.py      # WhatsApp link generator
├── requirements.txt        # Python dependencies
├── .env.template           # Environment variables template
├── .env                    # Your actual credentials (gitignored)
├── hydroelite.db           # SQLite database (auto-created)
└── SETUP.md               # This file

frontend/src/components/
└── AdminDashboard.jsx     # Complete admin interface
```

---

## Next Steps (Phase 2)

1. Build the public-facing website homepage
2. Create customer booking flow
3. Add payment integration (M-Pesa)
4. Implement email notifications
5. Add analytics dashboard

---

## Support

For issues or questions, check:
1. Flask logs for errors
2. Browser console for frontend errors
3. Cloudinary dashboard for image upload issues
4. WhatsApp link format: https://wa.me/2547XXXXXXXX?text=message
