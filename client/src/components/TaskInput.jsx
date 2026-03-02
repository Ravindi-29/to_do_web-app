import React, { useState } from 'react';
import api from '../api';
import { Plus } from 'lucide-react';

const TaskInput = ({ refreshTasks, isAdmin }) => {
    const [title, setTitle] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        setIsLoading(true);
        try {
            await api.post('/tasks', { title });
            setTitle('');
            refreshTasks();
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="task-input-container">
            <input
                type="text"
                placeholder={isAdmin ? "Create task as Admin..." : "Add a new task..."}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isLoading}
            />
            <button type="submit" className="btn-primary" disabled={isLoading || !title.trim()} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Plus size={18} /> Add
            </button>
        </form>
    );
};

export default TaskInput;
