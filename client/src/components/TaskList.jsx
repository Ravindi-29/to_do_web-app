import React from 'react';
import TaskItem from './TaskItem';

const TaskList = ({ tasks, refreshTasks, currentUser }) => {
    if (tasks.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
                No tasks found. Create one above!
            </div>
        );
    }

    return (
        <div className="task-list">
            {tasks.map((task) => (
                <TaskItem
                    key={task._id}
                    task={task}
                    refreshTasks={refreshTasks}
                    currentUser={currentUser}
                />
            ))}
        </div>
    );
};

export default TaskList;
