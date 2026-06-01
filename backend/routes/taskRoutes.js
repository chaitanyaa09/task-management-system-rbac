const express = require('express');
const { check } = require('express-validator');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { authenticateUser } = require('../middleware/authMiddleware');
const { validateFields } = require('../middleware/validatorMiddleware');

const router = express.Router();

// Apply authenticateUser middleware to all task routes
router.use(authenticateUser);

/**
 * @swagger
 * components:
 *   schemas:
 *     TaskInput:
 *       type: object
 *       required:
 *         - title
 *       properties:
 *         title:
 *           type: string
 *           description: The title of the task
 *           example: Complete assignment
 *         description:
 *           type: string
 *           description: Detailed description of the task
 *           example: Develop the node and react modules of the app
 *         status:
 *           type: string
 *           enum: [pending, in-progress, completed]
 *           default: pending
 *           description: Current state of the task
 *           example: in-progress
 *     TaskResponse:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 64fa87110c4f8b65287f394d
 *         title:
 *           type: string
 *           example: Complete assignment
 *         description:
 *           type: string
 *           example: Develop the node and react modules of the app
 *         status:
 *           type: string
 *           example: in-progress
 *         createdBy:
 *           type: string
 *           description: ID of the user who created this task
 *           example: 64fa82110c4f8b65287f394c
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: 2026-06-01T12:00:00.000Z
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           example: 2026-06-01T12:05:00.000Z
 */

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TaskInput'
 *     responses:
 *       201:
 *         description: Task created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/TaskResponse'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 *   get:
 *     summary: Get all tasks (Regular user gets own tasks, Admin gets all tasks)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of tasks retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 3
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TaskResponse'
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router
  .route('/')
  .post(
    [
      check('title', 'Title is required').notEmpty().trim(),
      check('status', 'Status must be pending, in-progress, or completed')
        .optional()
        .isIn(['pending', 'in-progress', 'completed']),
    ],
    validateFields,
    createTask
  )
  .get(getTasks);

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Get a single task by ID (Owner or Admin only)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The task ID
 *     responses:
 *       200:
 *         description: Task details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/TaskResponse'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Not the owner of the task, and not an admin)
 *       404:
 *         description: Task not found
 *       500:
 *         description: Server error
 *   put:
 *     summary: Update a task by ID (Owner or Admin only)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The task ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Complete assignment (updated)
 *               description:
 *                 type: string
 *                 example: Updated details...
 *               status:
 *                 type: string
 *                 enum: [pending, in-progress, completed]
 *                 example: completed
 *     responses:
 *       200:
 *         description: Task updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/TaskResponse'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Not the owner and not an admin)
 *       404:
 *         description: Task not found
 *       500:
 *         description: Server error
 *   delete:
 *     summary: Delete a task by ID (Owner or Admin only)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The task ID
 *     responses:
 *       200:
 *         description: Task deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Task deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (Not the owner and not an admin)
 *       404:
 *         description: Task not found
 *       500:
 *         description: Server error
 */
router
  .route('/:id')
  .get(getTaskById)
  .put(
    [
      check('title', 'Title cannot be empty').optional().notEmpty().trim(),
      check('status', 'Status must be pending, in-progress, or completed')
        .optional()
        .isIn(['pending', 'in-progress', 'completed']),
    ],
    validateFields,
    updateTask
  )
  .delete(deleteTask);

module.exports = router;
