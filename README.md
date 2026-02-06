# 🤰 IFA Care - Iron & Folic Acid Tracking App

A comprehensive web application for tracking Iron and Folic Acid (IFA) tablet adherence for pregnant women, healthcare workers, and administrators.

## 📋 Features

### For Patients 🤰
- Daily IFA tablet tracking (taken/missed)
- Streak counter & adherence percentage
- Interactive weekly & monthly charts
- Symptom logging with severity tracking
- Emergency contact management
- Complete medication history

### For Healthcare Workers 👩‍⚕️
- View assigned patients
- Monitor patient adherence rates
- Access patient logs and symptoms
- Quick patient contact
- Identify patients needing follow-up

### For Administrators 👨‍💼
- System-wide analytics dashboard
- User management (patients & workers)
- Assign workers to patients
- Track overall adherence rates
- Monitor recent system activity

## 🚀 Tech Stack

- **Frontend:** HTML5, Tailwind CSS, JavaScript (Vanilla)
- **Backend:** Firebase Firestore
- **Charts:** Chart.js
- **Icons:** Material Icons

## 📦 Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/ifa-care.git
   cd ifa-care
Set up Firebase:

Create a Firebase project at https://console.firebase.google.com/

Enable Firestore Database (Test mode)

Copy your Firebase config

Configure Firebase:

Rename firebase-config.example.js to firebase-config.js

Replace the placeholder values with your actual Firebase credentials

Open the app:

Simply open index.html in your browser

Or use a local server like Live Server (VS Code extension)

🗄️ Database Structure
Collections:
users - Patient, Worker, and Admin accounts

ifa_logs - Daily medicine tracking logs

symptoms - Patient symptom reports

emergency_contacts - Patient emergency contacts

assignments - Worker-to-Patient assignments

🔐 Default Test Accounts
Create these accounts for testing:

Patient: Phone: 1111111111, Password: test, Area: Area A

Worker: Phone: 2222222222, Password: test, Area: Area A

Admin: Phone: 3333333333, Password: test

📱 Usage
Login/Signup with your role (Patient/Worker/Admin)

Patients: Mark daily tablets, log symptoms, add emergency contacts

Workers: View assigned patients, monitor adherence

Admins: Assign workers to patients, view system analytics

🛠️ Future Enhancements
 Push notifications for daily reminders

 Password hashing & enhanced security

 Multi-language support (Hindi, Marathi)

 PDF report generation

 PWA (Progressive Web App) support

 Dark mode

 Offline functionality

📄 License
MIT License - feel free to use for educational or healthcare purposes!

👨‍💻 Developer
Built with ❤️ for improving maternal healthcare

⭐ If this project helped you, please give it a star!