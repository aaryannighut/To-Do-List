import React from 'react';

const TaskItem = ({ task, onToggle, onDelete }) => {
  // Defensive checks for missing fields (handling old data in DB)
  const priority = task.priority || 'Medium';
  const deadline = task.deadline ? new Date(task.deadline) : null;

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <div className="task-info">
        <span className="task-title">{task.title}</span>
        {task.description && (
          <span className="task-desc">{task.description}</span>
        )}
        <div className="task-meta">
          <span className={`badge badge-${priority.toLowerCase()}`}>
            {priority}
          </span>
          {deadline && !isNaN(deadline) && (
            <span className="task-date">
              Due: {deadline.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
            </span>
          )}
        </div>
      </div>
      
      <div className="task-actions">
        <button 
          className={`action-btn ${task.completed ? 'undo-btn' : 'complete-btn'}`}
          onClick={() => onToggle(task)}
          title={task.completed ? "Mark as Pending" : "Mark as Completed"}
        >
          {task.completed ? 'Undo' : '✓ Complete'}
        </button>
        <button className="delete-task" onClick={() => onDelete(task.id)} title="Delete Task">
          ✕
        </button>
      </div>
    </div>
  );
};

export default TaskItem;
