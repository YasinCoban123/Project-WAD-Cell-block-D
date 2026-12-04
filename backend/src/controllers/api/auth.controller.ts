import type { Request, Response } from "express";
import { User } from  "../../models/user.js";
import { hashPassword,comparePasswords  } from "../../utils/password.js"; //comparePasswords
import {AppDataSource} from "../../data-source.js";
import jwt from "jsonwebtoken";

const UserRepository = AppDataSource.getRepository(User);


async function loginUser(req: Request, res: Response) {
    const email = req.body.email;
    const plaintextPassword = req.body.password;

    const user = await UserRepository.findOneBy({ email: email })
    console.log("User found:", user); // Log the user object for debugging

    if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
    }

    const passwordsMatch = await comparePasswords(plaintextPassword, user.password_hash);

    if (!passwordsMatch) {
        return res.status(401).json({ message: "Invalid email or password" });
    }

    // TODO: Generate the JWT and send it back
    const token = jwt.sign(
    { 
        id: user.id, 
        role: user.role 
    }, 
    "my_temporary_secret_123", // Using a hardcoded secret for now
    { expiresIn: '1h' }
);

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });

}

async function createNewUser(req: Request, res: Response) {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ message: "all fields are required." });
        }

    const existmail = await UserRepository.findOneBy({"email": email});
    if(existmail != null) {
        return res.status(400).json({message: "email already in use"})
    }

    if (!username || !email || !password) {
        return res.status(400).json({ message: "all fields are required." });
    }


    const password_hash = await hashPassword(password)

    const newUser = new User(username, email, password_hash, "user")
    await UserRepository.save(newUser)

    const { password_hash: _, ...userwithoutPassword } = newUser
    res.status(201).json(userwithoutPassword)
}


export {loginUser, createNewUser}