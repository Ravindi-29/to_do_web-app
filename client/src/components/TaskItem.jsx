import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../api';

const TaskItem = ({ task, refreshTasks, currentUser }) => {
    const [isUpdating, setIsUpdating] = useState(false);

    // Users can only toggle completion on their tasks. Admins can toggle any.
    const handleToggle = async () => {
        if (isUpdating) return;
        setIsUpdating(true);
        try {
            await api.put(`/tasks/${task._id}`, { completed: !task.completed });
            refreshTasks();
        } catch (err) {
            console.error(err);
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDelete = async () => {
        if (confirm('Are you sure you want to delete this task?')) {
            try {
                await api.delete(`/tasks/${task._id}`);
                refreshTasks();
            } catch (err) {
                console.error(err);
            }
        }
    };

    const canEdit = currentUser.role === 'admin' || currentUser.id === task.owner?._id;

    return (
        <div className={`task-item ${task.completed ? 'completed' : ''}`}>
            <div className="task-content">
                <label className="checkbox-container">
                    <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={handleToggle}
                        disabled={!canEdit}
                    />
                    <span className="checkmark"></span>
                </label>
                <div>
                    <span className="task-title">{task.title}</span>
                    {task.createdByRole === 'admin' && (
                        <span className="task-badge">⭐ Admin</span>
                    )}
                </div>
            </div>

            {canEdit && (
                <button className="btn-icon" onClick={handleDelete} title="Delete Task">
                    <Trash2 size={18} />
                </button>
            )}
        </div>
    );
};

export default TaskItem;
