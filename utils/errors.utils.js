//fichier qui gère les erreurs
//TODO//utiliser les bonnes pratiques actuels de gestions d'erreurs sur un projet réel
//erreurs lors de l'inscription
module.exports.signUpError = (err) => {

    let errors = { pseudo: '', email: '', password: '' }; // Initialisation des erreurs

    if (err.message.includes('pseudo')) { // Vérifie si l'erreur concerne le pseudo
        errors.pseudo = 'Pseudo incorrect ou déjà pris'; // Erreur pour le pseudo
    }

    if (err.message.includes('email')) { // Vérifie si l'erreur concerne l'email
        errors.email = 'Please enter a valid email address'; // Erreur pour l'email
    }

    if (err.message.includes('password')) { // Vérifie si l'erreur concerne le mot de passe
        errors.password = 'Le mot de passe doit faire au moins 6 caractères'; // Erreur pour le mot de passe
    }


    if (err.code === 11000) { // Vérifie si l'erreur est due à une clé dupliquée (email ou pseudo déjà utilisé)
        if (err.keyValue.pseudo) {
            errors.pseudo = 'Ce pseudo est déjà pris'; // Erreur pour le pseudo
        }
        if (err.keyValue.email) {
            errors.email = 'Cet email est déjà enregistré'; // Erreur pour l'email
        }
    }

    return errors; // Retourne les erreurs, actuellement vide
}


//erreurs lors de la connexion
module.exports.signInErrors = (err) => {
    let errors = { email: "", password: "" }

    if (err.message.includes("email")) errors.email = "Email inconnue"

    if (err.password.includes("password")) errors.password = "Le mot de passe ne correspond pas"

    return errors
}


//erreurs lors de l'ajout du photo de profile
module.exports.uploadErrors = (err) => {
    let errors = { format: "", maxSize: "" }

    if (err.message.includes("Invalid file type")) errors.format = "Format incompatible"

    if (err.message.includes("File size too large")) errors.maxSize = "Le fichier depasse 500ko"

    return errors
}