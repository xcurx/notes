import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt"
import { PrismaClient } from "@/app/generated/prisma";
import jwt from "jsonwebtoken"

const prisma = new PrismaClient()

const cookieOptions = { 
    httpOnly: true, 
    secure: process.env.NODE_ENV === 'production', 
    maxAge: 3600, 
    path: '/' 
}

export async function POST(req: NextRequest) {
    const {email, password} = await req.json();

    if (!email || !password) {
        return NextResponse.json({
            error: "Email and password are required"
        }, { status: 400 });
    }

    const userExist = await prisma.user.findUnique({
        where: { email }
    })

    if (!userExist) {
        return NextResponse.json({
            error: "User does not exist"
        }, { status: 404 });
    }

    const isPasswordCorrect = await bcrypt.compare(password, userExist.password);

    if (!isPasswordCorrect) {
        return NextResponse.json({
            error: "Invalid credentials"
        }, { status: 401 });
    }

    const user = {
        id: userExist.id,
        email: userExist.email,
        name: userExist.name,
        role: userExist.role,
        tenantId: userExist.tenantId,
    }

    try {
        const token = jwt.sign({ ...user }, process.env.JWT_SECRET!, { expiresIn: '1h' });
        const response = NextResponse.json({ user, token }, { status: 200 });
        response.cookies.set("token", token, cookieOptions);
        return response;
    } catch (error) {
        console.log(error);
        return NextResponse.json({
            message: "Could not sign the token",
            error
        }, { status: 500 });
    }
}