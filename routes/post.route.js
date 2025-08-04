const router = require('express').Router(); // Importation du routeur express
const postController = require('../controllers/post.controller') // Importation du contrôleur des posts
const multer = require('multer'); // Importation de multer pour la gestion des fichiers
const upload = multer(); // Initialisation de multer sans configuration spécifique

//route pour tous les posts
router.get('/', postController.readPost) //pour lire tous les posts
router.post('/', upload.single('file'), postController.createPost) //pour crée les posts
router.put('/:id', postController.updatePost) //route pour mettre à jour les posts
router.delete('/:id', postController.deletePost) //route pour supprimer les posts
router.patch('/like-post/:id', postController.likePost) //route pour liker un post
router.patch('/unlike-post/:id', postController.unLikePost) //route pour unliker un post

//routes pour les commentaires sur les posts
router.patch('/comment-post/:id', postController.commentPost) //route pour commenter un post
router.patch('/edit-comment-post/:id', postController.editCommentPost) //route pour éditer un commentaire sur un post
router.patch('/delete-comment-post/:id', postController.deleteCommentPost) //route pour supprimer un commentaire sur un post






module.exports = router; // Exportation du routeur pour l'utiliser dans le fichier server.js