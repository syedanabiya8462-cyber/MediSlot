# MediSlot – Doctor Appointment Booking System

MediSlot is a full-stack doctor appointment booking application that allows patients to find doctors, book appointments, and manage their bookings. It also provides an administrative dashboard for managing doctors and patient appointments.

## Features

### Patient Features
- Patient registration and login.
- Browse available doctors.
- Search doctors by name and specialization.
- View doctor qualifications, experience, availability, and consultation fees.
- Book appointments by selecting a date and available time slot.
- View appointment history and upcoming appointments.
- Cancel pending appointments.
- Secure authentication using JWT.

### Admin Features
- Secure admin login.
- Admin dashboard with appointment statistics.
- View and manage patient appointments.
- Update appointment statuses.
- Add, edit, and delete doctor records.
- Search and filter doctor information.

### Security Features
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.
- Protected patient and admin routes.
- Database-level protection against duplicate active appointment slots.

## Technology Stack

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- React Router
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- REST API

**Database**
- MySQL
- TiDB Cloud (MySQL-compatible cloud database)
- MySQL2
- Database-level constraints for preventing duplicate active appointment slots

**Development Tools**
- Visual Studio Code
- Git and GitHub
- Docker
- Vite

## Deployment Architecture

MediSlot is deployed using cloud hosting services.

| Component | Platform |
|---|---|
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Database | TiDB Cloud |
| Source Code | GitHub |

## Application Screenshots

### Homepage
![MediSlot Homepage](screenshots/homepage.png)

### Doctors Listing
![Doctors Listing](screenshots/doctors.png)

### Patient Dashboard
![Patient Dashboard](screenshots/patient-dashboard.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Admin Doctor Management
![Admin Doctor Management](screenshots/admin-doctors.png)

### Architecture

```text
           Patient / Admin
                  |
                  v
          React Frontend
             (Render)
                  |
                  | REST API Requests
                  v
         Node.js + Express
             (Render)
                  |
                  | Secure TLS Connection
                  v
           TiDB Cloud
          (MySQL Database)
```

The frontend communicates with the backend through REST APIs, while the backend securely connects to the cloud-hosted database.
## Project Structure

```text
MediSlot/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/syedanabiya8462-cyber/MediSlot.git
cd MediSlot
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
DB_HOST=127.0.0.1
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=medislot_db
DB_PORT=3306
JWT_SECRET=your_secure_random_secret
FRONTEND_URL=http://localhost:5173
```

Configure MySQL and create the required database and tables before starting the backend.

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### 4. Production Build

To generate an optimized frontend build:

```bash
cd frontend
npm run build
```

To preview the production build:

```bash
npm run preview
```

## Application Workflows

**Patient Workflow**

Register → Login → Find Doctor → Select Date and Time → Book Appointment → View Appointments → Cancel Appointment

**Admin Workflow**

Admin Login → Admin Dashboard → View Appointments → Update Appointment Status → Manage Doctors

## Future Enhancements

- Online payment integration.
- Email and SMS appointment notifications.
- Doctor-specific dashboards.
- Patient medical history management.
- Improved appointment reminders and notifications.
- Enhanced reporting and analytics for administrators.

## Author

**Syeda Nabiya Sulthana**

Full Stack Developer

**Technical Skills:** React.js, JavaScript, Node.js, Express.js, MySQL, REST APIs, Git and GitHub.

## License

This project was developed as a full-stack development course project.

## Live Demo

**MediSlot is deployed and available online!**

- **Frontend:** https://medislot-frontend-sqem.onrender.com
- **Backend API:** https://medislot-bhph.onrender.com
- **Database:** TiDB Cloud

Open the live application and explore the patient and administrator workflows.

*Note: The backend is hosted on Render's free tier, so the first request after inactivity may take some time to respond.*