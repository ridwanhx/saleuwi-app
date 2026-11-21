import prisma from "@/lib/prisma";

export async function retrieveUsers() {
    const users = await prisma.user.findMany({
        select: {
            id: true,
            email: true,
            name: true,
        }
    });

    return users;
}

export async function createUser(payload: {
    name?: string | null;
    email: string;
}) {
    // cek apakah email sudah ada
    const existingUser = await prisma.user.findUnique({
        where: { email: payload.email },
    });

    // beri kondisi
    // jika existing user mengembalikan nilai, throw Error
    if (existingUser) {
        throw new Error("EMAIL_ALREADY_EXISTS");
    }

    return await prisma.user.create({
        data: {
            name: payload.name || null,
            email: payload.email,
        },
        select: {
            id: true,
            name: true,
            email: true,
        },
    });
}