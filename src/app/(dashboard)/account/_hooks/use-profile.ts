import { useQuery } from "@tanstack/react-query";
import { getSession } from "next-auth/react";

export interface UserProfile {
    id: string;
    username: string;
    email: string;
    phone: string;
    firstName: string;
    lastName: string;
    profilePhoto: string;
    emailVerified: boolean;
    phoneVerified: boolean;
    role: string;
}

export default function useProfile() {
    return useQuery<UserProfile>({
        queryKey: ['profile'],
        staleTime: 1000 * 60 * 5,
        queryFn: async () => {

            const session = await getSession();
            const response = await fetch(`${process.env.NEXT_PUBLIC_API}/api/users/profile`, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.token ?? ''}`,
                },
            });
            const payload = await response.json();
            if (!response.ok) throw new Error('Failed to fetch profile');
            if (!payload.user) throw new Error('No user data returned');
            return payload.user as UserProfile;
        },
    });
}