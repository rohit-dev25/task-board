# 📋 Task Management Board

A collaborative Kanban-style task management application built with React and Firebase. This project demonstrates real-time data synchronization, user authentication, and an intuitive drag-and-drop interface.

![Task Board](https://img.shields.io/badge/React-18.x-blue) ![Firebase](https://img.shields.io/badge/Firebase-10.x-orange) ![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

- 🔐 **User Authentication** - Secure email/password authentication with Firebase
- ✅ **Task Management** - Create, view, and organize tasks efficiently
- 🎯 **Drag & Drop** - Intuitive drag-and-drop interface to move tasks between columns
- 👥 **Task Assignment** - Assign tasks to team members
- 📅 **Due Dates** - Set and track task deadlines
- 🔄 **Real-time Sync** - Instant updates across all users using Firestore
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices

## 🎬 Demo

### Task Board Interface
- **To Do** - New tasks start here
- **In Progress** - Tasks currently being worked on
- **Done** - Completed tasks

## 🛠️ Technologies Used

- **Frontend:** React.js (Hooks, Functional Components)
- **Backend:** Firebase
  - Firebase Authentication (Email/Password)
  - Cloud Firestore (Real-time Database)
- **Styling:** Inline CSS with modern gradients
- **Drag & Drop:** HTML5 Drag and Drop API

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Firebase account

### Steps

1. **Clone the repository**
```bash
   git clone https://github.com/rohit-dev25/task-board.git
   cd task-board
```

2. **Install dependencies**
```bash
   npm install
```

3. **Firebase Configuration**
   
   The project is already configured with Firebase. To use your own Firebase project:
   
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project or use existing one
   - Enable Authentication (Email/Password method)
   - Create a Firestore Database (Start in test mode)
   - Copy your Firebase config and update in `src/App.js`

4. **Set up Firestore Security Rules**
   
   Go to Firestore → Rules and paste:
```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null;
       }
       match /tasks/{taskId} {
         allow read, write: if request.auth != null;
       }
     }
   }
```

5. **Run the application**
```bash
   npm start
```
   
   The app will open at `http://localhost:3000`

## 🚀 Usage

### Getting Started

1. **Sign Up**
   - Click "Don't have an account? Sign Up"
   - Enter your email and password (min 6 characters)
   - Click "Sign Up"

2. **Login**
   - Enter your registered email and password
   - Click "Login"

3. **Create Tasks**
   - Click "Add New Task" button
   - Fill in task details:
     - Title (required)
     - Description (optional)
     - Assign to a user (optional)
     - Due date (optional)
   - Click "Create Task"

4. **Manage Tasks**
   - Drag tasks between columns (To Do → In Progress → Done)
   - Tasks update in real-time for all users

## 📂 Project Structure
```
task-board/
├── public/
│   └── index.html
├── src/
│   ├── App.js           # Main application component
│   ├── index.js         # Entry point
│   └── index.css        # Global styles
├── package.json
└── README.md
```

## 🔑 Key Features Explained

### Authentication
- Secure user registration and login
- Error handling for invalid credentials
- Session management with Firebase Auth

### Real-time Updates
- Firestore listeners automatically sync data
- Changes reflect instantly across all connected users

### Drag & Drop
- Native HTML5 drag and drop API
- Smooth animations and visual feedback
- Automatic status updates on drop

## 🔮 Future Enhancements

- [ ] Edit and delete tasks
- [ ] Task priority levels (High, Medium, Low)
- [ ] Task comments and activity log
- [ ] Email notifications for task assignments
- [ ] Dark mode toggle
- [ ] Task search and filtering
- [ ] User profile management
- [ ] Export tasks to CSV/PDF
- [ ] Task categories/labels

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👤 Author

**Rohit**
- GitHub: [@rohit-dev25](https://github.com/rohit-dev25)

## 🙏 Acknowledgments

- Firebase for providing excellent backend services
- React community for comprehensive documentation
- Inspiration from various Kanban board implementations

---

⭐ If you find this project helpful, please consider giving it a star!
