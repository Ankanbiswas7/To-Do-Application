import React, { useState, useEffect } from 'react';
import { Plus, Check, X, Filter, CheckCircle2, Circle, Trash2, RefreshCw, AlertCircle } from 'lucide-react';

const TodoApp = () => {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ total: 0, active: 0, completed: 0 });

  const API_BASE_URL = 'http://localhost:8080/api/tasks';

  // Fetch tasks from API
  const fetchTasks = async (filterStatus = 'all') => {
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`${API_BASE_URL}?status=${filterStatus}`);
      if (!response.ok) {
        throw new Error('Failed to fetch tasks');
      }
      
      const data = await response.json();
      setTasks(data);
      
      // Fetch stats
      await fetchStats();
      
    } catch (err) {
      setError('Failed to load tasks. Make sure the backend is running on port 8080.');
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch task statistics
  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/stats`);
      if (response.ok) {
        const statsData = await response.json();
        setStats(statsData);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  // Load tasks on component mount and when filter changes
  useEffect(() => {
    fetchTasks(filter);
  }, [filter]);

  // Add a new task
  const addTask = async () => {
    if (inputValue.trim() === '') return;
    
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: inputValue.trim(),
          completed: false
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create task');
      }
      
      setInputValue('');
      await fetchTasks(filter);
      
    } catch (err) {
      setError(`Failed to add task: ${err.message}`);
      console.error('Error adding task:', err);
    } finally {
      setLoading(false);
    }
  };

  // Toggle task completion
  const toggleTask = async (id, currentStatus) => {
    try {
      setError('');
      
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          completed: !currentStatus
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update task');
      }
      
      await fetchTasks(filter);
      
    } catch (err) {
      setError(`Failed to update task: ${err.message}`);
      console.error('Error toggling task:', err);
    }
  };

  // Remove a task
  const removeTask = async (id) => {
    try {
      setError('');
      
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete task');
      }
      
      await fetchTasks(filter);
      
    } catch (err) {
      setError(`Failed to delete task: ${err.message}`);
      console.error('Error removing task:', err);
    }
  };

  // Clear all completed tasks
  const clearCompleted = async () => {
    try {
      setError('');
      setLoading(true);
      
      const response = await fetch(`${API_BASE_URL}/completed`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to clear completed tasks');
      }
      
      await fetchTasks(filter);
      
    } catch (err) {
      setError(`Failed to clear completed tasks: ${err.message}`);
      console.error('Error clearing completed tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading) {
      addTask();
    }
  };

  // Refresh tasks
  const refreshTasks = () => {
    fetchTasks(filter);
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString();
    } catch {
      return '';
    }
  };

  return (
    <>
      <style jsx>{`
        .todo-app {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          padding: 20px;
        }

        .container {
          max-width: 800px;
          margin: 0 auto;
        }

        .header {
          text-align: center;
          margin-bottom: 30px;
          color: white;
        }

        .header h1 {
          font-size: 2.5rem;
          margin: 0 0 10px 0;
          font-weight: bold;
          text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }

        .header p {
          font-size: 1.1rem;
          margin: 5px 0;
          opacity: 0.9;
        }

        .header .save-info {
          font-size: 0.9rem;
          opacity: 0.7;
          margin-top: 10px;
        }

        .card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.2);
          margin-bottom: 20px;
          overflow: hidden;
        }

        .card-content {
          padding: 25px;
        }

        .input-section {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .task-input {
          flex: 1;
          padding: 12px 16px;
          border: 2px solid #e1e5e9;
          border-radius: 12px;
          font-size: 1rem;
          outline: none;
          transition: all 0.3s ease;
        }

        .task-input:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .task-input:disabled {
          background: #f5f5f5;
          cursor: not-allowed;
        }

        .btn {
          border: none;
          padding: 12px 20px;
          border-radius: 12px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s ease;
          text-decoration: none;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none !important;
        }

        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(102, 126, 234, 0.5);
        }

        .btn-secondary {
          background: #f8f9fa;
          color: #6c757d;
          border: 1px solid #dee2e6;
        }

        .btn-secondary:hover:not(:disabled) {
          background: #e9ecef;
        }

        .error-banner {
          background: #fee;
          border: 1px solid #fcc;
          color: #c33;
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .loading-indicator {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #667eea;
          font-weight: 500;
        }

        .loading-spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .stats-filters {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 20px;
        }

        .stats {
          display: flex;
          gap: 20px;
          font-size: 0.9rem;
          color: #666;
        }

        .stat-item {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .filters {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .filter-btn {
          padding: 8px 16px;
          border: none;
          border-radius: 8px;
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .filter-btn.active {
          background: #667eea;
          color: white;
          box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
        }

        .filter-btn:not(.active) {
          background: #f5f5f5;
          color: #666;
        }

        .filter-btn:not(.active):hover {
          background: #e9e9e9;
        }

        .actions {
          border-top: 1px solid #f0f0f0;
          padding-top: 20px;
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
        }

        .action-btn {
          background: none;
          border: none;
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          transition: color 0.3s ease;
          padding: 4px 8px;
          border-radius: 4px;
        }

        .action-btn.danger {
          color: #e74c3c;
        }

        .action-btn.danger:hover {
          color: #c0392b;
          background: #ffeaea;
        }

        .action-btn.primary {
          color: #667eea;
        }

        .action-btn.primary:hover {
          color: #5a6fd8;
          background: #f0f2ff;
        }

        .empty-state {
          padding: 60px 20px;
          text-align: center;
          color: #999;
        }

        .empty-icon {
          margin: 0 auto 20px auto;
          opacity: 0.5;
        }

        .empty-state h3 {
          font-size: 1.2rem;
          margin: 0 0 8px 0;
          color: #666;
        }

        .empty-state p {
          font-size: 0.9rem;
          margin: 0;
        }

        .task-list {
          border-top: 1px solid #f0f0f0;
        }

        .task-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 25px;
          border-bottom: 1px solid #f5f5f5;
          transition: all 0.3s ease;
          position: relative;
        }

        .task-item:hover {
          background: #f9f9f9;
        }

        .task-item:last-child {
          border-bottom: none;
        }

        .task-checkbox {
          width: 24px;
          height: 24px;
          border: 2px solid #ddd;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          flex-shrink: 0;
        }

        .task-checkbox.completed {
          background: #27ae60;
          border-color: #27ae60;
          color: white;
        }

        .task-checkbox:not(.completed):hover {
          border-color: #27ae60;
          background: #f0f8f0;
        }

        .task-content {
          flex: 1;
          min-width: 0;
        }

        .task-text {
          font-weight: 500;
          margin: 0 0 4px 0;
          transition: all 0.3s ease;
          word-wrap: break-word;
        }

        .task-text.completed {
          color: #999;
          text-decoration: line-through;
        }

        .task-date {
          font-size: 0.8rem;
          color: #999;
          margin: 0;
        }

        .delete-btn {
          padding: 8px;
          background: none;
          border: none;
          color: #999;
          cursor: pointer;
          border-radius: 8px;
          transition: all 0.3s ease;
          opacity: 0;
          flex-shrink: 0;
        }

        .task-item:hover .delete-btn {
          opacity: 1;
        }

        .delete-btn:hover {
          background: #ffe6e6;
          color: #e74c3c;
        }

        .footer {
          text-align: center;
          margin-top: 30px;
          color: white;
          font-size: 0.9rem;
          opacity: 0.8;
        }

        .connection-status {
          font-size: 0.8rem;
          margin-top: 5px;
        }

        .connection-status.connected {
          color: #27ae60;
        }

        .connection-status.disconnected {
          color: #e74c3c;
        }

        @media (max-width: 768px) {
          .todo-app {
            padding: 10px;
          }

          .header h1 {
            font-size: 2rem;
          }

          .stats-filters {
            flex-direction: column;
            align-items: stretch;
          }

          .stats {
            justify-content: center;
          }

          .filters {
            justify-content: center;
          }

          .input-section {
            flex-direction: column;
          }

          .task-input {
            width: 100%;
          }

          .btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
      
      <div className="todo-app">
        <div className="container">
          {/* Header */}
          <div className="header">
            <h1>✨ My Tasks</h1>
            <p>Stay organized and get things done</p>
            <p className="save-info">🚀 Connected to Spring Boot Backend</p>
            <div className={`connection-status ${error ? 'disconnected' : 'connected'}`}>
              {error ? '❌ Backend Disconnected' : '✅ Backend Connected'}
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="error-banner">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {/* Add Task Input */}
          <div className="card">
            <div className="card-content">
              <div className="input-section">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Add a new task..."
                  className="task-input"
                  disabled={loading}
                />
                <button 
                  onClick={addTask} 
                  className="btn btn-primary"
                  disabled={loading || !inputValue.trim()}
                >
                  {loading ? <RefreshCw size={18} className="loading-spinner" /> : <Plus size={18} />}
                  Add Task
                </button>
              </div>
            </div>
          </div>

          {/* Stats and Filters */}
          <div className="card">
            <div className="card-content">
              <div className="stats-filters">
                {/* Stats */}
                <div className="stats">
                  <div className="stat-item">
                    <Circle size={16} color="#667eea" />
                    <span>{stats.active} active</span>
                  </div>
                  <div className="stat-item">
                    <CheckCircle2 size={16} color="#27ae60" />
                    <span>{stats.completed} completed</span>
                  </div>
                  <div className="stat-item">
                    <span>Total: {stats.total}</span>
                  </div>
                </div>

                {/* Filter Buttons */}
                <div className="filters">
                  <button
                    onClick={refreshTasks}
                    className="btn btn-secondary"
                    disabled={loading}
                    title="Refresh tasks"
                  >
                    <RefreshCw size={16} className={loading ? 'loading-spinner' : ''} />
                  </button>
                  
                  {['all', 'active', 'completed'].map((filterType) => (
                    <button
                      key={filterType}
                      onClick={() => setFilter(filterType)}
                      className={`filter-btn ${filter === filterType ? 'active' : ''}`}
                      disabled={loading}
                    >
                      {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              {(stats.completed > 0) && (
                <div className="actions">
                  <button 
                    onClick={clearCompleted} 
                    className="action-btn danger"
                    disabled={loading}
                  >
                    Clear {stats.completed} completed task{stats.completed !== 1 ? 's' : ''}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Loading Indicator */}
          {loading && tasks.length === 0 && (
            <div className="card">
              <div className="card-content">
                <div className="loading-indicator">
                  <RefreshCw size={20} className="loading-spinner" />
                  <span>Loading tasks...</span>
                </div>
              </div>
            </div>
          )}

          {/* Task List */}
          {!loading || tasks.length > 0 ? (
            <div className="card">
              {tasks.length === 0 ? (
                <div className="empty-state">
                  {stats.total === 0 ? (
                    <div>
                      <Circle size={48} className="empty-icon" />
                      <h3>No tasks yet</h3>
                      <p>Add your first task above to get started!</p>
                    </div>
                  ) : (
                    <div>
                      <Filter size={48} className="empty-icon" />
                      <h3>No {filter} tasks</h3>
                      <p>Try switching to a different filter</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="task-list">
                  {tasks.map((task) => (
                    <div key={task.id} className="task-item">
                      {/* Toggle Button */}
                      <div
                        onClick={() => toggleTask(task.id, task.completed)}
                        className={`task-checkbox ${task.completed ? 'completed' : ''}`}
                      >
                        {task.completed && <Check size={14} />}
                      </div>

                      {/* Task Content */}
                      <div className="task-content">
                        <p className={`task-text ${task.completed ? 'completed' : ''}`}>
                          {task.text}
                        </p>
                        <p className="task-date">
                          Added {formatDate(task.createdAt)}
                          {task.updatedAt && task.updatedAt !== task.createdAt && 
                            ` • Updated ${formatDate(task.updatedAt)}`
                          }
                        </p>
                      </div>

                      {/* Delete Button */}
                      <button
                        onClick={() => removeTask(task.id)}
                        className="delete-btn"
                        title="Delete task"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {/* Footer */}
          {stats.total > 0 && (
            <div className="footer">
              Keep up the great work! 🎉
              <br />
              <small>Data stored in H2 Database via Spring Boot</small>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default TodoApp;