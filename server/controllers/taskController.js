const Task = require('../models/Task');

exports.getTasks = async (req, res) => {
    try {
        // Both admin and user can see their own tasks.
        // However, if we wanted admins to see all tasks, we could add logic for that.
        // The requirement says "User also can create own todo list", so we'll fetch tasks owned by the user
        // or if admin, perhaps they fetch all tasks or their own? 
        // Usually, admins can see all tasks, users see their own. Let's make it so admins see all, users see their own.
        let filter = {};
        if (req.user.role === 'user') {
            filter = { owner: req.user.id };
        }
        const tasks = await Task.find(filter).populate('owner', 'username role');
        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createTask = async (req, res) => {
    try {
        // "Admin creates tasks and Users can mark them as completed"
        // "User also can create own todo list"
        const { title, ownerId } = req.body;

        // Default owner is the person creating it unless specified by admin
        const owner = (req.user.role === 'admin' && ownerId) ? ownerId : req.user.id;

        const newTask = new Task({
            title,
            owner,
            createdByRole: req.user.role
        });

        const savedTask = await newTask.save();
        res.status(201).json(await savedTask.populate('owner', 'username role'));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateTask = async (req, res) => {
    try {
        const { completed, title } = req.body;
        let task = await Task.findById(req.params.id);

        if (!task) return res.status(404).json({ message: 'Task not found' });

        // Ensure permission to modify (admin, or task owner)
        if (req.user.role !== 'admin' && task.owner.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        if (completed !== undefined) task.completed = completed;
        if (title !== undefined) task.title = title;

        const updatedTask = await task.save();
        res.status(200).json(await updatedTask.populate('owner', 'username role'));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteTask = async (req, res) => {
    try {
        let task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ message: 'Task not found' });

        if (req.user.role !== 'admin' && task.owner.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        await Task.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Task deleted successfully', id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.clearCompleted = async (req, res) => {
    try {
        let filter = { completed: true };
        if (req.user.role === 'user') {
            filter.owner = req.user.id;
        }
        await Task.deleteMany(filter);
        res.status(200).json({ message: 'Completed tasks cleared successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
