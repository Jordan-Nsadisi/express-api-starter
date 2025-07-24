const mongoose = require('mongoose'); // Importation du module mongoose pour gérer la base de données MongoDB
const { isEmail } = require('validator'); // Importation du module validator pour valider les emails
const bcrypt = require('bcrypt') //importation de la bibilio bcrypt pour hacher les mots de passe

const userSchema = new mongoose.Schema({ // Définition du schéma pour les utilisateurs
    pseudo: {
        type: String,
        required: true,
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
userSchema.pre("save", async function (next) {
    const crypt = await bcrypt.genSalt();
    this.password = await bcrypt.hash(this.password, crypt);
    next()
})


module.exports = mongoose.model('User', userSchema); // Exportation du modèle utilisateur pour l'utiliser dans d'autres fichiers