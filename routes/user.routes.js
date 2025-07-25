//
const router = require('express').Router(); // Importation du routeur express
const authController = require('../controllers/auth.controller.js'); // Importation du contrôleur d'authentification
const userController = require('../controllers/user.controller.js') // Importation du contrôleur crud des utilisateurs

//auth
router.post('/register', authController.signUp); // Route url pour l'inscription des utilisateurs

module.exports = router; // Exportation du routeur pour l'utiliser dans le fichier server.js