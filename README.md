# Excel React App - Product Marksheet Management

A full-stack web application for managing product marksheet data with user and admin authentication, built with React frontend and Node.js/Express backend.

## Features

- **User Authentication**: Separate login/register for users and admins
- **Excel Data Management**: View and manage product marksheet data from Excel files
- **Protected Routes**: Role-based access control
- **Real-time Updates**: Live data synchronization
- **Responsive Design**: Modern UI with professional styling

## Tech Stack

### Frontend
- React 19.1.1
- React Router DOM 7.8.1
- Axios for API calls
- React Icons

### Backend
- Node.js
- Express.js
- PostgreSQL (for authentication)
- JWT for authentication
- XLSX for Excel file processing
- Socket.io for real-time updates

## Project Structure

```
excel-react-app/
├── client/                 # React frontend
│   ├── src/
│   │   ├── Pages/         # React components
│   │   ├── api.js         # API configuration
│   │   ├── ProtectedRoute.js # Route protection
│   │   └── App.js         # Main app component
│   └── package.json
├── server/                 # Node.js backend
│   ├── auth.js            # Authentication routes
│   ├── excel.js           # Excel data routes
│   ├── db.js              # Database connection
│   ├── server.js          # Main server file
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL database
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd excel-react-app
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Database Setup**
   - Create a PostgreSQL database
   - Create the required tables:
   ```sql
   CREATE TABLE users (
     id SERIAL PRIMARY KEY,
     username TEXT UNIQUE NOT NULL,
     password TEXT NOT NULL
   );

   CREATE TABLE admins (
     id SERIAL PRIMARY KEY,
     username TEXT UNIQUE NOT NULL,
     password TEXT NOT NULL
   );
   ```

5. **Environment Configuration**
   Create `.env` file in the server directory:
   ```env
   PORT=5000
   JWT_SECRET=your-secret-key-here
   DB_USER=your-db-username
   DB_HOST=localhost
   DB_DATABASE=your-database-name
   DB_PASSWORD=your-db-password
   DB_PORT=5432
   ```

### Running the Application

1. **Start the server**
   ```bash
   cd server
   npm start
   ```
   Server will run on http://localhost:5000

2. **Start the client**
   ```bash
   cd client
   npm start
   ```
   Client will run on http://localhost:3000

## Usage

1. **Access the application**: Open http://localhost:3000
2. **Select profile**: Choose between User or Admin
3. **Register/Login**: Create an account or login with existing credentials
4. **View data**: Access the product marksheet data through the dashboard
5. **Navigation**: Use the Get Started button to access the Excel data

## API Endpoints

### Authentication
- `POST /api/auth/register/user` - Register new user
- `POST /api/auth/register/admin` - Register new admin
- `POST /api/auth/login/user` - User login
- `POST /api/auth/login/admin` - Admin login
- `GET /api/auth/verify` - Verify JWT token
- `POST /api/auth/logout` - Logout

### Excel Data
- `GET /api/excel/data` - Get Excel data as JSON

## Routes

- `/` - Profile selection page
- `/login/:role` - Login page (user/admin)
- `/register/:role` - Registration page (user/admin)
- `/userdesign` - User landing page (protected)
- `/admindesign` - Admin landing page (protected)
- `/user/dashboard/` - User Excel data view (protected)
- `/admin` - Admin Excel data view (protected)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the ISC License.

## Support

For support and questions, please contact the development team.
