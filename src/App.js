import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDZX03UgoLqR4tu9kLFlD-N62DOVWSmhnY",
  authDomain: "task-board-55f3b.firebaseapp.com",
  projectId: "task-board-55f3b",
  storageBucket: "task-board-55f3b.appspot.com",
  messagingSenderId: "423512831528",
  appId: "1:423512831528:web:ffdd26c1ddb7fd498d671d"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [tasks, setTasks] = useState({
    todo: [],
    inprogress: [],
    done: []
  });

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignedTo: '',
    dueDate: ''
  });

  const [users, setUsers] = useState([]);
  const [draggedTask, setDraggedTask] = useState(null);
  const [draggedFrom, setDraggedFrom] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      if (currentUser) {
        loadTasks();
        loadUsers();
      }
    });

    return () => unsubscribe();
  }, []);

  const loadUsers = async () => {
    const snapshot = await getDocs(collection(db, 'users'));
    setUsers(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  const loadTasks = async () => {
    const snapshot = await getDocs(collection(db, 'tasks'));
    const allTasks = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

    setTasks({
      todo: allTasks.filter(t => t.status === 'todo'),
      inprogress: allTasks.filter(t => t.status === 'inprogress'),
      done: allTasks.filter(t => t.status === 'done')
    });
  };

  const handleAuth = async (e) => {
  e.preventDefault();
  setError('');
  
  try {
    if (isSignup) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await addDoc(collection(db, 'users'), {
        email: cred.user.email,
        uid: cred.user.uid,
        createdAt: new Date()
      });
      setIsSignup(false);
      setError('✅ Account created successfully! Please login now.');
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    setEmail('');
    setPassword('');
  } catch (err) {
    // Handle specific error codes
    if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
      setError('❌ No account found with this email. Please create an account first.');
    } else if (err.code === 'auth/wrong-password') {
      setError('❌ Incorrect password. Please try again.');
    } else if (err.code === 'auth/email-already-in-use') {
      setError('❌ Email already registered. Please login instead.');
    } else if (err.code === 'auth/weak-password') {
      setError('❌ Password should be at least 6 characters.');
    } else if (err.code === 'auth/invalid-email') {
      setError('❌ Please enter a valid email address.');
    } else if (err.code === 'auth/missing-password') {
      setError('❌ Please enter a password.');
    } else if (err.code === 'auth/invalid-login-credentials') {
      setError('❌ Invalid login credentials. Please check your email and password or create an account first.');
    } else {
      setError('❌ ' + err.message);
    }
  }
};

  const handleLogout = async () => {
    await signOut(auth);
    setTasks({ todo: [], inprogress: [], done: [] });
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) {
      setError('Task title is required');
      return;
    }

    await addDoc(collection(db, 'tasks'), {
      ...newTask,
      status: 'todo',
      createdBy: user.email,
      createdAt: new Date()
    });

    setNewTask({ title: '', description: '', assignedTo: '', dueDate: '' });
    setShowTaskForm(false);
    setError('');
    loadTasks();
  };

  const handleDragStart = (task, col) => {
    setDraggedTask(task);
    setDraggedFrom(col);
  };

  const handleDrop = async (targetCol) => {
    if (!draggedTask || draggedFrom === targetCol) return;

    await updateDoc(doc(db, 'tasks', draggedTask.id), {
      status: targetCol
    });

    setDraggedTask(null);
    setDraggedFrom(null);
    loadTasks();
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          fontSize: '24px',
          color: 'white',
          fontWeight: '600'
        }}>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'Arial, sans-serif',
        padding: '20px'
      }}>
        <div style={{
          background: 'white',
          padding: '40px',
          borderRadius: '12px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
          width: '100%',
          maxWidth: '400px'
        }}>
          <h2 style={{
            textAlign: 'center',
            color: '#333',
            marginBottom: '30px',
            fontSize: '28px',
            margin: '0 0 30px 0'
          }}>
            {isSignup ? '🚀 Create Account' : '👋 Welcome Back'}
          </h2>

          {error && (
            <div style={{
              background: error.includes('✅') ? '#d4edda' : '#f8d7da',
              color: error.includes('✅') ? '#155724' : '#721c24',
              padding: '12px',
              borderRadius: '6px',
              marginBottom: '20px',
              fontSize: '14px',
              border: error.includes('✅') ? '1px solid #c3e6cb' : '1px solid #f5c6cb'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleAuth}>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '14px',
                marginBottom: '16px',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                fontSize: '16px',
                boxSizing: 'border-box',
                transition: 'border 0.3s'
              }}
              onFocus={e => e.target.style.borderColor = '#667eea'}
              onBlur={e => e.target.style.borderColor = '#e0e0e0'}
            />
            
            <input
              type="password"
              placeholder="Password (min 6 characters)"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '14px',
                marginBottom: '20px',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                fontSize: '16px',
                boxSizing: 'border-box',
                transition: 'border 0.3s'
              }}
              onFocus={e => e.target.style.borderColor = '#667eea'}
              onBlur={e => e.target.style.borderColor = '#e0e0e0'}
            />

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '14px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'transform 0.2s',
                marginBottom: '16px'
              }}
              onMouseOver={e => e.target.style.transform = 'translateY(-2px)'}
              onMouseOut={e => e.target.style.transform = 'translateY(0)'}
            >
              {isSignup ? 'Sign Up' : 'Login'}
            </button>
          </form>

          <button
            onClick={() => {
              setIsSignup(!isSignup);
              setError('');
            }}
            style={{
              width: '100%',
              padding: '12px',
              background: 'transparent',
              color: '#667eea',
              border: '2px solid #667eea',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseOver={e => {
              e.target.style.background = '#667eea';
              e.target.style.color = 'white';
            }}
            onMouseOut={e => {
              e.target.style.background = 'transparent';
              e.target.style.color = '#667eea';
            }}
          >
            {isSignup ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    );
  }

  const columnStyles = {
    todo: { background: '#fff4e6', borderTop: '4px solid #ff9800' },
    inprogress: { background: '#e3f2fd', borderTop: '4px solid #2196f3' },
    done: { background: '#e8f5e9', borderTop: '4px solid #4caf50' }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f7fa',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '20px 40px',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        flexWrap: 'wrap'
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '28px' }}>📋 Task Board</h1>
          <p style={{ margin: '5px 0 0 0', opacity: 0.9, fontSize: '14px' }}>{user.email}</p>
        </div>
        <button
          onClick={handleLogout}
          style={{
            padding: '10px 24px',
            background: 'rgba(255,255,255,0.2)',
            color: 'white',
            border: '2px solid white',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s'
          }}
          onMouseOver={e => {
            e.target.style.background = 'white';
            e.target.style.color = '#667eea';
          }}
          onMouseOut={e => {
            e.target.style.background = 'rgba(255,255,255,0.2)';
            e.target.style.color = 'white';
          }}
        >
          Logout
        </button>
      </div>

      <div style={{ padding: '30px 40px' }}>
        <button
          onClick={() => setShowTaskForm(!showTaskForm)}
          style={{
            padding: '12px 24px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            marginBottom: '20px',
            transition: 'transform 0.2s',
            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
          }}
          onMouseOver={e => e.target.style.transform = 'translateY(-2px)'}
          onMouseOut={e => e.target.style.transform = 'translateY(0)'}
        >
          ➕ Add New Task
        </button>

        {showTaskForm && (
          <div style={{
            background: 'white',
            padding: '24px',
            borderRadius: '12px',
            marginBottom: '30px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ marginTop: 0, color: '#333' }}>Create New Task</h3>
            <form onSubmit={addTask}>
              <input
                placeholder="Task Title *"
                value={newTask.title}
                onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '12px',
                  marginBottom: '12px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '6px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
              <textarea
                placeholder="Description (optional)"
                value={newTask.description}
                onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  marginBottom: '12px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '6px',
                  fontSize: '14px',
                  minHeight: '80px',
                  boxSizing: 'border-box',
                  fontFamily: 'Arial, sans-serif',
                  resize: 'vertical'
                }}
              />
              <select
                value={newTask.assignedTo}
                onChange={e => setNewTask({ ...newTask, assignedTo: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  marginBottom: '12px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '6px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              >
                <option value="">Assign to...</option>
                {users.map(u => (
                  <option key={u.id} value={u.email}>{u.email}</option>
                ))}
              </select>
              <input
                type="date"
                value={newTask.dueDate}
                onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })}
                style={{
                  width: '100%',
                  padding: '12px',
                  marginBottom: '16px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '6px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="submit"
                  style={{
                    padding: '12px 24px',
                    background: '#4caf50',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    flex: 1
                  }}
                >
                  Create Task
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowTaskForm(false);
                    setNewTask({ title: '', description: '', assignedTo: '', dueDate: '' });
                  }}
                  style={{
                    padding: '12px 24px',
                    background: '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    flex: 1
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px'
        }}>
          {['todo', 'inprogress', 'done'].map(col => (
            <div
              key={col}
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDrop(col)}
              style={{
                ...columnStyles[col],
                borderRadius: '12px',
                padding: '16px',
                minHeight: '400px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
            >
              <h3 style={{
                margin: '0 0 16px 0',
                fontSize: '18px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                color: '#333'
              }}>
                {col === 'todo' ? '📝 To Do' : col === 'inprogress' ? '⚡ In Progress' : '✅ Done'}
                <span style={{
                  marginLeft: '8px',
                  background: 'rgba(0,0,0,0.1)',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '12px'
                }}>
                  {tasks[col].length}
                </span>
              </h3>
              
              {tasks[col].map(t => (
                <div
                  key={t.id}
                  draggable
                  onDragStart={() => handleDragStart(t, col)}
                  style={{
                    background: 'white',
                    borderRadius: '8px',
                    padding: '16px',
                    marginBottom: '12px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                    cursor: 'move',
                    transition: 'all 0.3s',
                    border: '1px solid rgba(0,0,0,0.05)'
                  }}
                  onMouseOver={e => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.08)';
                  }}
                >
                  <div style={{
                    fontWeight: '600',
                    fontSize: '16px',
                    color: '#333',
                    marginBottom: '8px'
                  }}>
                    {t.title}
                  </div>
                  
                  {t.description && (
                    <div style={{
                      fontSize: '14px',
                      color: '#666',
                      marginBottom: '8px',
                      lineHeight: '1.5'
                    }}>
                      {t.description}
                    </div>
                  )}
                  
                  <div style={{
                    display: 'flex',
                    gap: '8px',
                    flexWrap: 'wrap',
                    marginTop: '12px'
                  }}>
                    {t.assignedTo && (
                      <span style={{
                        background: '#e3f2fd',
                        color: '#1976d2',
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '500'
                      }}>
                        👤 {t.assignedTo}
                      </span>
                    )}
                    {t.dueDate && (
                      <span style={{
                        background: '#fff3e0',
                        color: '#f57c00',
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '500'
                      }}>
                        📅 {t.dueDate}
                      </span>
                    )}
                  </div>
                  
                  <div style={{
                    fontSize: '11px',
                    color: '#999',
                    marginTop: '8px',
                    paddingTop: '8px',
                    borderTop: '1px solid #f0f0f0'
                  }}>
                    Created by: {t.createdBy}
                  </div>
                </div>
              ))}
              
              {tasks[col].length === 0 && (
                <div style={{
                  textAlign: 'center',
                  padding: '40px 20px',
                  color: '#999',
                  fontSize: '14px'
                }}>
                  No tasks here yet
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default App;