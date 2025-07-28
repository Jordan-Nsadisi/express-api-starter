const mongoose = require('mongoose'); // Importation du module mongoose pour gérer la base de données MongoDB
const { isEmail } = require('validator'); // Importation du module validator pour valider les emails
const bcrypt = require('bcrypt') //importation de la bibilio bcrypt pour hacher les mots de passe

const userSchema = new mongoose.Schema({ // Définition du schéma pour les utilisateurs
    pseudo: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 2,
        maxlength: 20,
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true,
        lowercase: true, // Convertit l'email en minuscules
        validate: [isEmail, 'Please enter a valid email address'], // Valide que l'email est au format correct
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
        maxlength: 1024,
    },
    picture: {
        type: String,
        default: "./uploads/profil/random-user.png"
    },
    bio: {
        type: String,
        maxLenght: 1024
    },
    followers: {
        type: [String],
    },
    following: {
        type: [String],
    },
    likes: {
        type: [String],
    }
},
    { timestamps: true } // Ajoute des champs de timestamps pour createdAt et updatedAt
)

//play function before save into DB, for hash password
userSchema.pre("save", async function (next) { // Middleware pour hacher le mot de passe avant de sauvegarder l'utilisateur
    const crypt = await bcrypt.genSalt(); // Génération d'un sel pour le hachage du mot de passe
    this.password = await bcrypt.hash(this.password, crypt); // Hachage du mot de passe avec le sel généré
    next(); // Appel de next() pour passer au middleware suivant ou à la sauvegarde
})

//play function pour decrypter le mot de passe pendant le login
userSchema.statics.login = async function (email, password) { 

    const user = await this.findOne({ email }) // Recherche d'un utilisateur avec l'email fourni

    if (user) { 

        const auth = await bcrypt.compare(password, user.password) // Comparaison du mot de passe fourni avec le mot de passe haché dans la base de données

        if (auth) { // Si la comparaison est réussie, l'utilisateur est authentifié
            return user // Retourne l'utilisateur authentifié
        }

        throw Error('incorrect password') // Si le mot de passe est incorrect, une erreur est levée
    }

    throw Error('incorrect email') // Si aucun utilisateur n'est trouvé avec l'email fourni, une erreur est levée
}


module.exports = mongoose.model('User', userSchema); // Exportation du modèle utilisateur pour l'utiliser dans d'autres fichiers