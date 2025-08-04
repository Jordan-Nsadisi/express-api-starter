//
const router = require('express').Router(); // Importation du routeur express
const authController = require('../controllers/auth.controller.js'); // Importation du contrôleur d'authentification
const userController = require('../controllers/user.controller.js') // Importation du contrôleur crud des utilisateurs
const uploadController = require('../controllers/upload.controller.js')
const multer = require('multer'); // Importation de multer pour la gestion des fichiers
const upload = multer(); // Initialisation de multer sans configuration spécifique

//auth
router.post('/register', authController.signUp); // Route url pour l'inscription des utilisateurs
router.post('/login', authController.signIn) //route pour se connecter
router.get('/logout', authController.logout) //route pour se deconnecter

//user DB (ensemble des routes crud pour le user)
router.get('/', userController.getAllUsers) //route pour renvoyer les users
router.get('/:id', userController.userInfos) //route pour renvoyer un user par rapport à son id
router.put('/:id', userController.updateUser) //route pour metrre à jour un user
router.delete('/:id', userController.deleteUser) //route pour supprimer un user
router.patch('/follow/:id', userController.followUser) //route pour suivre un user
router.patch('/unfollow/:id', userController.unFollowUser) //route de-suivre un user

//upload
router.patch('/upload', upload.single('file'), uploadController.uploadProfil) //route pour la photo de profile

module.exports = router; // Exportation du routeur pour l'utiliser dans le fichier server.js