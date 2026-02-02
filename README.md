# Dautsh Land School - German Language Learning Platform

A modern web application for learning German language with interactive lessons and progress tracking.

## 🚀 Features

- **User Authentication** - Secure login and registration system
- **Modern UI** - Beautiful, responsive design
- **Course Management** - Structured learning paths from A1 to C2
- **Progress Tracking** - Monitor your learning journey
- **Interactive Lessons** - Engaging content with videos and exercises

## 📁 Project Structure

```
dautsh-land-school/
├── frontend/
│   ├── auth/
│   │   ├── login.html
│   │   └── register.html
│   └── assets/
│       ├── css/
│       │   └── auth.css
│       └── js/
│           └── auth.js
├── backend/
│   ├── api/
│   │   └── auth/
│   │       ├── login.php
│   │       └── register.php
│   ├── config/
│   │   └── database.php
│   ├── models/
│   │   └── User.php
│   └── database/
│       └── schema.sql
├── .env
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites
- XAMPP (Apache + MySQL + PHP)
- Modern web browser

### Installation Steps

1. **Clone or Download** this project to your XAMPP htdocs folder:
   ```
   C:\xampp\htdocs\dautsh-land-school\
   ```

2. **Start XAMPP**
   - Open XAMPP Control Panel
   - Start Apache and MySQL services

3. **Create Database**
   - Open phpMyAdmin: `http://localhost/phpmyadmin`
   - Click "Import" tab
   - Select `backend/database/schema.sql`
   - Click "Go" to import the database

4. **Configure Environment**
   - Open `.env` file
   - Update database credentials if needed (default should work with XAMPP)

5. **Access the Application**
   - Open your browser
   - Navigate to: `http://localhost/dautsh-land-school/frontend/auth/login.html`

## 🔐 Default Credentials

**Admin Account:**
- Email: admin@dautshland.com
- Password: Admin@123

## 🎨 Features Overview

### Authentication System
- ✅ User registration with validation
- ✅ Secure login with password hashing
- ✅ Remember me functionality
- ✅ Password visibility toggle
- ✅ Social login placeholders (Google, Facebook)

### Database Schema
- Users management
- Courses (A1-C2 levels)
- Enrollments tracking
- Lessons content
- Progress monitoring

## 🔧 Technologies Used

### Frontend
- HTML5
- CSS3 (Modern animations & gradients)
- Vanilla JavaScript
- Font Awesome icons

### Backend
- PHP 7.4+
- MySQL
- PDO for database operations
- Password hashing with bcrypt

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile devices

## 🚧 Future Enhancements

- [ ] Dashboard for students
- [ ] Course content management
- [ ] Video lessons integration
- [ ] Quiz system
- [ ] Certificate generation
- [ ] Payment gateway integration
- [ ] Email verification
- [ ] Password reset functionality

## 🤝 Support

For issues or questions, please create an issue in the repository.

## 📄 License

This project is for educational purposes.

---

**Happy Learning! Viel Erfolg! 🇩🇪**
