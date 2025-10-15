const bcrypt =require ('bcrypt');
const jwt =require ('jsonwebtoken');
const User = require('../models/User');
require ('dotenv').config();

//voir pour mise en cache token

exports.signup=(req, res, next)=>{
    const {email, password} = req.body;
    const trimEmail = email?.trim(); //retire espace avant et après
    const trimPassword = password?.trim();
    if(!trimEmail || !trimPassword){
        return res.status(400).json({ message:"Les champs email et mot de passe sont obligatoires."});
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // methode regEx pour email
    if (!emailRegex.test(trimEmail)){
        return res.status(400).json({message:"Format email invalide"});
    }
    if (trimPassword.length<8){
        return res.status(400).json({message:'Le mot de passe doit contenir au moins 8 caractères'});
    }
    const uppercasePassword= /[A-Z]/.test(trimPassword);
    if(!uppercasePassword){
        return res.status(400).json({message:"le mot de passe doit contenir au moins une majuscule"});
    }

    bcrypt.hash(trimPassword, 10)
    .then(hash => {
        const user =new User ({
            email: trimEmail,
            password:hash        
        });
        user.save()
        .then(()=> res.status(201).json({message:'Utilisateur créé.'}))
        .catch(error => res.status(400).json({error}));
    })
    .catch(error=>res.status(500).json({error}));
};

exports.login=(req, res, next)=>{
    User.findOne({email:req.body.email})
    .then(user=>{
        if(!user){
            return res.status(401).json({message:'Login et/ou mot de passe incorrect(s)'});
        }
        bcrypt.compare(req.body.password, user.password)
        .then(valid=>{
            if (!valid){
                return res.status(401).json({message: 'Login et/ou mot de passe incorrect(s).'});
            }
            res.status(200).json({
                userId: user._id,
                token: jwt.sign(
                    {userId:user._id},
                    process.env.JWT_SECRET,
                    {expiresIn:'24h'}
                )
            });
        })
        .catch(error=>res.status(500).json({error}));
    })
    .catch(error =>{ res.status(500).json({error});
    })
};