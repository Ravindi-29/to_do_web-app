import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import TaskInput from './TaskInput';
import TaskList from './TaskList';
import api from '../api';
import { LogOut, Trash2 } from 'lucide-react';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [tasks, setTasks] = useState([]);
    const navigate = useNavigate();

    const fetchTasks = async () => {
        try {
            const res = await api.get('/tasks');
            setTasks(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleClearCompleted = async () => {
        try {
            await api.delete('/tasks/clear/completed');
            fetchTasks();
        } catch (err) {
            console.error(err);
        }
    };

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.completed).length;

    return (
        <div className="dashboard-container">
            <div className="header-row">
                <div>
                    <h2>Hi, {user.username}</h2>
                    <p className="subtitle" style={{ textAlign: 'left', marginBottom: 0 }}>
                        {user.role === 'admin' ? 'Admin Dashboard' : 'User Dashboard'}
                    </p>
                </div>
                <button className="logout-btn" onClick={handleLogout}>
                    <LogOut size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                    Logout
                </button>
            </div>

            <TaskInput refreshTasks={fetchTasks} isAdmin={user.role === 'admin'} />

            <div className="task-stats">
                <span>Task Progress</span>
                <span>{completedTasks} / {totalTasks} Completed</span>
            </div>

            <TaskList tasks={tasks} refreshTasks={fetchTasks} currentUser={user} />

            {completedTasks > 0 && (
                <button
                    className="btn-danger"
                    onClick={handleClearCompleted}
                    style={{ alignSelf: 'flex-end', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '10px' }}
                >
                    <Trash2 size={16} />
                    Clear Completed
                </button>
            )}
        </div>
    );
};

export default Dashboard;
