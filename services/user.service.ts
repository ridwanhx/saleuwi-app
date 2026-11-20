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