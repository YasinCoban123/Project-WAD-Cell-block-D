import type { Request, Response } from "express";
import { User } from "../../models/User.js";
import { hashPassword, comparePasswords } from "../../utils/password.js";
import { AppDataSource } from "../../data-source.js";

import jwt from "jsonwebtoken"

const userRepository = AppDataSource.getRepository(User)

async function loginUser(req: Request, res: Response) {

    const email = req.body.email;
    const plaintextPassword = req.body.password;

    const user = await userRepository.findOneBy({ email: email })

    if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
    }

    const passwordsMatch = await comparePasswords(plaintextPassword, user.password_hash);

    if (!passwordsMatch) {
        return res.status(401).json({ message: "Invalid email or password" });
    }


    const token = jwt.sign(
        { 
            id: user.id,    
            role: user.role
        }, 
        process.env.JWT_SECRET as string,
        { expiresIn: '1h' }
    );


    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}

async function createNewUser(req: Request, res: Response) {
    const {name, email, password} = req.body;
    if (name === "" || email === ""  || password === 0){
        res.status(400).json({message: "User form invalid"});
        return;
    }

    const existingUser = await userRepository.findOneBy({"email": email})

    if (existingUser != null){
        res.status(400).json({message: "User email already used"});
    }

    const hashed_password = await hashPassword(password);
    const newUser = new User(name, email, hashed_password, 'user')

    await userRepository.save(newUser)
    const { password_hash: _password_hash, ...savedUser } = newUser;
    res.status(201).json(savedUser)

}

export {loginUser, createNewUser}