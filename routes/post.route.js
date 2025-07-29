const router = require('express').Router(); // Importation du routeur express
const postController = require('../controllers/post.controller') // Importation du contrôleur des posts

//route pour tous les posts
router.get('/', postController.readPost) //pour lire tous les posts
router.post('/', postController.createPost) //pour crée les posts
router.put('/:id', postController.updatePost) //route pour mettre à jour les posts
router.delete('/:id', postController.delete.post) //route pour supprimer les posts







module.exports = router; // Exportation du routeur pour l'utiliser dans le fichier server.js