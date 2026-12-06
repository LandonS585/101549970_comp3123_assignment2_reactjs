const express = require('express');
const { query } = require('express-validator');
const employeeController = require('../controllers/employeeController');
const authMiddleware = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const uploadProfilePicture = require('../middleware/upload');
const { employeeRules, idParamRules, idQueryRules } = require('../validators/employeeValidator');

const router = express.Router();

const searchRules = [
  query('department')
    .optional()
    .isString().withMessage('department must be text')
    .isLength({ max: 100 }).withMessage('department is too long'),
  query('position')
    .optional()
    .isString().withMessage('position must be text')
    .isLength({ max: 100 }).withMessage('position is too long')
];

router.use(authMiddleware);

router.get('/employees', employeeController.getEmployees);

// search must come before /employees/:eid or "search" is treated as an id
router.get('/employees/search', searchRules, validate, employeeController.searchEmployees);

router.post('/employees', uploadProfilePicture, employeeRules, validate, employeeController.createEmployee);
router.get('/employees/:eid', idParamRules, validate, employeeController.getEmployeeById);
router.put('/employees/:eid', uploadProfilePicture, idParamRules, employeeRules, validate, employeeController.updateEmployee);
router.delete('/employees', idQueryRules, validate, employeeController.deleteEmployee);

module.exports = router;