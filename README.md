## Student Management App

Full-stack app to register, view, update, and delete students using React, Node.js/Express, and MongoDB.

### Features
- Responsive registration form (HTML/CSS) with JavaScript validation
- React UI with live list and basic create/update/delete
- Express.js REST API
- MongoDB with Mongoose model and validation

### Project Structure
```
backend/
  server.js
  package.json
  src/models/Student.js
  src/routes/students.js
frontend/
  package.json
  vite.config.js
  index.html
  src/main.jsx
  src/App.jsx
  src/components/StudentList.jsx
  public/registration.html
  public/style.css
  public/validation.js
```

### Prerequisites
- Node.js 18+
- MongoDB running locally (or a cloud URI)

### Backend Setup
1. Open a terminal in `backend/`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in `backend/` (same directory as `server.js`):
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/student_management
   PORT=5000
   ```
   
4. Start the server:
   ```bash
   npm run dev
   ```
   The API runs at `http://localhost:5000`.

### Frontend Setup (React)
1. Open a new terminal in `frontend/`
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Create `.env` in `frontend/` to point to your API if different:
   ```env
   VITE_API_BASE_URL=http://localhost:5000
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```
   Open the printed URL (default `http://localhost:5173`).

### Single-Page Frontend
The app now uses a single React page for registration and management. No separate static form is needed.

### API Endpoints
- `GET /api/students` – list all students
- `GET /api/students/:id` – get one student
- `POST /api/students` – create student `{ name, rollNo, branch, email }`
- `PUT /api/students/:id` – update student
- `DELETE /api/students/:id` – delete student

### Notes
- Unique constraints on `rollNo` and `email`
- Basic validation both client-side and server-side


