const Task = require('../models/Task');

const createTask = async (taskData) => {
  return await Task.create(taskData);
};

const getTasksForUser = async (userId) => {
  return await Task.find({ createdBy: userId }).populate('createdBy', 'name email role');
};

const getAllTasks = async () => {
  return await Task.find({}).populate('createdBy', 'name email role');
};

const getTaskById = async (taskId) => {
  return await Task.findById(taskId).populate('createdBy', 'name email role');
};

const updateTask = async (taskId, updateData) => {
  return await Task.findByIdAndUpdate(taskId, updateData, {
    new: true,
    runValidators: true,
  });
};

const deleteTask = async (taskId) => {
  return await Task.findByIdAndDelete(taskId);
};

module.exports = {
  createTask,
  getTasksForUser,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
