import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/tasks`);
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const addTask = async (taskData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/tasks`, taskData);
      setTasks([...tasks, response.data]);
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const toggleTask = async (task) => {
    try {
      const updatedTask = { ...task, completed: !task.completed };
      const { id, ...payload } = updatedTask; // remove id to prevent validation errors in strict setups
      await axios.put(`${API_BASE_URL}/tasks/${task.id}`, payload);
      setTasks(tasks.map((t) => (t.id === task.id ? updatedTask : t)));
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const clearAllTasks = async () => {
    if (!window.confirm("Are you sure you want to clear all tasks?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/tasks-clear-all`);
      setTasks([]);
    } catch (error) {
      console.error('Error clearing tasks:', error);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(`${API_BASE_URL}/tasks/${taskId}`);
      setTasks(tasks.filter((t) => t.id !== taskId));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  // Stats calculation - ensure tasks is always an array
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const totalTasks = safeTasks.length;
  const activeTasks = safeTasks.filter(t => !t.completed).length;
  const completedTasks = safeTasks.filter(t => t.completed).length;

  const filteredTasks = safeTasks.filter((task) => {
    if (filter === 'Active') return !task.completed;
    if (filter === 'Completed') return task.completed;
    const taskPriority = task.priority || 'Medium';
    if (['High', 'Medium', 'Low'].includes(filter)) return taskPriority === filter;
    return true; // "All"
  });

  return (
    <div className="container">
      <header>
        <h1>✔️ Task Manager</h1>
        <p>Organize your work and get things done</p>
      </header>

      <main>
        <TaskForm onTaskAdded={addTask} />

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-value">{totalTasks}</span>
            <span className="stat-label">Total Tasks</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{activeTasks}</span>
            <span className="stat-label">Active</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{completedTasks}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>

        <div className="filters-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '10px' }}>
          <div className="filters" style={{ marginBottom: 0 }}>
            {['All', 'Active', 'Completed', 'High', 'Medium', 'Low'].map(f => (
              <button 
                key={f}
                className={`filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          {tasks.length > 0 && (
            <button className="clear-all-btn" onClick={clearAllTasks}>
              Clear All Tasks
            </button>
          )}
        </div>

        {filteredTasks.length > 0 ? (
          <TaskList
            tasks={filteredTasks}
            onToggle={toggleTask}
            onDelete={deleteTask}
          />
        ) : (
          <div className="empty-state">
             <p>No tasks found in this category!</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
