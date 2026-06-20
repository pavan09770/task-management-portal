const express = require('express');
const TaskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Apply authMiddleware to all task routes
router.use(authMiddleware);

// Stats route must be defined BEFORE parameter route /:id to prevent clashes
router.get('/stats', TaskController.getStats);

router.get('/', TaskController.getAll);
router.post('/', TaskController.create);
router.put('/:id', TaskController.updateStatus);
router.delete('/:id', TaskController.delete);

module.exports = router;
