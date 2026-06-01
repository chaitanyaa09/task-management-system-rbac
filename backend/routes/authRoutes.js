const express = require('express');
const { check } = require('express-validator');
const { register, login, getAllUsers } = require('../controllers/authController');
const { authenticateUser, authorizeRoles } = require('../middleware/authMiddleware');
const { validateFields } = require('../middleware/validatorMiddleware');

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     UserRegisterInput:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - password
 *       properties:
 *         name:
 *           type: string
 *           description: The user's name
 *           example: Jane Doe
 *         email:
 *           type: string
 *           format: email
 *           description: The user's email (must be unique)
 *           example: jane@example.com
 *         password:
 *           type: string
 *           format: password
 *           description: The user's password (min 6 characters)
 *           example: securepass123
 *         role:
 *           type: string
 *           enum: [user, admin]
 *           description: User authorization role (defaults to 'user')
 *           example: user
 *     UserLoginInput:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: The user's registered email
 *           example: jane@example.com
 *         password:
 *           type: string
 *           format: password
 *           description: The user's password
 *           example: securepass123
 *     AuthResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         token:
 *           type: string
 *           description: Signed JWT access token
 *           example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *         user:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *               example: 64fa82110c4f8b65287f394c
 *             name:
 *               type: string
 *               example: Jane Doe
 *             email:
 *               type: string
 *               example: jane@example.com
 *             role:
 *               type: string
 *               example: user
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserRegisterInput'
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Validation error or user already exists
 *       500:
 *         description: Server error
 */
router.post(
  '/register',
  [
    check('name', 'Name is required').notEmpty().trim(),
    check('email', 'Please include a valid email').isEmail().normalizeEmail(),
    check('password', 'Password must be at least 6 characters').isLength({ min: 6 }),
    check('role', 'Role must be user or admin').optional().isIn(['user', 'admin']),
  ],
  validateFields,
  register
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Log in user and obtain JWT token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserLoginInput'
 *     responses:
 *       200:
 *         description: User authenticated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Invalid credentials
 *       500:
 *         description: Server error
 */
router.post(
  '/login',
  [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').notEmpty(),
  ],
  validateFields,
  login
);

/**
 * @swagger
 * /auth/users:
 *   get:
 *     summary: View all users (Admin only)
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all registered users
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
 *                   example: 2
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: 64fa82110c4f8b65287f394c
 *                       name:
 *                         type: string
 *                         example: Jane Doe
 *                       email:
 *                         type: string
 *                         example: jane@example.com
 *                       role:
 *                         type: string
 *                         example: user
 *       401:
 *         description: Unauthorized (Token is missing or invalid)
 *       403:
 *         description: Forbidden (User is not an admin)
 *       500:
 *         description: Server error
 */
router.get('/users', authenticateUser, authorizeRoles('admin'), getAllUsers);

module.exports = router;
