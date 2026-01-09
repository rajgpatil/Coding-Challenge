# Roxiler Systems – Store Rating Platform

## Run Project Locally

Clone the repository:
```bash
git clone https://github.com/your-username/roxiler-systems.git
cd roxiler-systems
```

### Backend Setup

Navigate to backend directory:
```bash
cd backend
npm install
```

Create a `.env` file in backend with:
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=store_ratings
DB_PORT=3306
JWT_SECRET=your_secret_key
CORS_ORIGIN=http://localhost:3000
```

Create the database:
```bash
mysql -u root -p
CREATE DATABASE store_ratings;
```

Start backend:
```bash
npm run dev
```

Backend runs on: http://localhost:5000

### Frontend Setup

Navigate to frontend directory (in a new terminal):
```bash
cd frontend
npm install
```

Create a `.env` file in frontend with:
```
VITE_API_BASE_URL=http://localhost:5000
```

Start frontend:
```bash
npm run dev
```

Frontend runs on: http://localhost:3000

### Access Application

Open in browser:
```
http://localhost:3000
```
