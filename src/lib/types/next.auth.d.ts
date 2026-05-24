import { User } from "next-auth"

declare module "next-auth" {
    // Extends next-auth User with app-specific fields
    interface User {
        accessToken: string;
        user: {
            id: string,
            username: string,
            firstName: string,
            lastName: string,
            email: string,
            phone: string,
            role: string,
            emailVerified: boolean,
            phoneVerified: boolean,
            profilePhoto: string,
            createdAt: string,
            updatedAt: string,
        }
    }

    // Extends Session to include token and full user object
    interface Session {
        token: string;
        user: {
            id: string,
            username: string,
            firstName: string,
            lastName: string,
            email: string,
            phone: string,
            role: string,
            emailVerified: boolean,
            phoneVerified: boolean,
            profilePhoto: string,
            createdAt: string,
            updatedAt: string,
        }
    }
}

declare module "next-auth/jwt" {
    // Extends JWT to include accessToken and user
    interface JWT {
        accessToken: string,
        user: {
            id: string,
            username: string,
            firstName: string,
            lastName: string,
            email: string,
            phone: string,
            role: string,
            emailVerified: boolean,
            phoneVerified: boolean,
            profilePhoto: string,
            createdAt: string,
            updatedAt: string,
        }
    }
}