# DigitalLib - Library Management System

A modern, responsive Library Management System built with HTML, CSS, JavaScript, and Firebase Firestore.

## Features

### Pages Included
- **index.html** - Home page with search, hero section, and feature cards
- **login.html** - Authentication page for admin and student login
- **dashboard.html** - Admin dashboard with statistics and charts
- **books.html** - Manage books (add, edit, delete, search)
- **students.html** - Manage students (add, edit, delete, search)
- **issue.html** - Issue and return books with fine calculation
- **issued-books.html** - View all issued books
- **fines.html** - Manage fines
- **reports.html** - Generate reports with CSV/PDF export
- **profile.html** - User profile page
- **settings.html** - Application settings
- **about.html** - About the software

### Technical Features
- **Firebase Firestore** backend with modular SDK
- **Real-time updates** with Firestore listeners
- **Modern glassmorphism UI** design
- **Dark/Light theme** toggle
- **Responsive design** for mobile and desktop
- **Search suggestions** and history
- **Charts** for analytics (Chart.js)
- **Export** to CSV and PDF
- **Fine calculation** for overdue books
- **Session management** with localStorage

## Setup Instructions

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the wizard
3. Give your project a name (e.g., "DigitalLib")

### 2. Enable Firestore Database
1. In your Firebase project, go to "Build" > "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select a location close to your users

### 2.1 Set Firebase Rules (IMPORTANT!)
1. Go to "Firestore Database" > "Rules" tab
2. Replace the rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

3. Click "Publish"

**Without this, data will NOT save to Firebase!**

### 3. Get Firebase Configuration
1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click the web icon (`</>`) to add a web app
4. Register your app with a nickname
5. Copy the `firebaseConfig` object

### 4. Update Firebase Configuration
Edit `firebase.js` and replace the placeholder values:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 5. Create Demo User (Optional)
For testing, manually add a user document to your `users` collection:

1. In Firestore, click "Start collection"
2. Collection ID: `users`
3. Add a document with these fields:
   - `name`: "Admin User"
   - `email`: "admin@digitalib.com"
   - `password`: "admin123"
   - `userType`: "admin"

You can also create a student user:
   - `name`: "Student User"
   - `email`: "student@digitalib.com"
   - `password`: "student123"
   - `userType`: "student"

### 6. Deploy (Optional)
You can run this project locally using any web server:

**Using Python:**
```bash
python -m http.server 8000
```

**Using Node.js:**
```bash
npx serve
```

**Using VS Code:**
Install the "Live Server" extension and click "Go Live"

## File Structure

```
├── index.html          # Home page
├── login.html          # Login page
├── dashboard.html      # Admin dashboard
├── books.html          # Manage books
├── students.html       # Manage students
├── issue.html          # Issue/Return books
├── issued-books.html   # View all issues
├── fines.html          # Manage fines
├── reports.html         # Reports & exports
├── profile.html        # User profile
├── settings.html       # Settings
├── about.html          # About page
├── style.css           # All styles
├── script.js           # Utility functions
└── firebase.js         # Firebase configuration
```

## Collections in Firestore

The app uses these Firestore collections:

- **users** - User accounts (name, email, password, userType)
- **books** - Book records (title, author, isbn, category, quantity)
- **students** - Student records (name, rollNumber, email, department)
- **issuedBooks** - Issue records (studentId, bookId, issueDate, dueDate, status, fine)
- **searchHistory** - Search history (searchText, timestamp)

## Usage

### Admin Features
- Add, edit, delete books
- Add, edit, delete students
- Issue books to students
- Process book returns
- View and manage fines
- Generate reports
- Export data to CSV/PDF

### Student Features
- View borrowed books
- View profile
- Search books

## Customization

### Theme
Toggle between dark and light themes using the floating button in the bottom-right corner.

### Fine Settings
Adjust the fine rate per day in Settings page (default: $5/day).

### Issue Period
Set the default book issue period in Settings page (default: 14 days).

## Browser Support
- Chrome (recommended)
- Firefox
- Safari
- Edge

## License
This project is for educational purposes.

## Support
For issues or questions, please create an issue in the repository.

---

Built with ❤️ using modern web technologies
