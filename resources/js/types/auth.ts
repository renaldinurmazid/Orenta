export type User = {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    avatar?: string;
    phone_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};
