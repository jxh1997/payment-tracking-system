
export interface User {
    id: number;
    name: string;
    userNo: string;
    password: string;
    email: string;
    phone: string;
    enabledFlag: string;
    createdDt: string;
}

export interface Register {
    username: string;
    password: string;
    email: string;
}