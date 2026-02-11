const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

const { validateLogin } = require('../middleware/validationMiddleware');

router.post('/login', validateLogin, authController.login);

module.exports = router;
