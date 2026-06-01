const express = require('express');

const router = express.Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: API Health Check
 *     tags: [Utility]
 *     responses:
 *       200:
 *         description: Server is online and functioning
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 */
router.get('/', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

module.exports = router;
