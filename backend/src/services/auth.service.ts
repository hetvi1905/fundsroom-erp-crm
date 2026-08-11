import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../prismaClient";

export const loginUser = async (
  username: string,
  password: string
) => {
  const user = await prisma.user.findUnique({
    where: { username }
  });

  if (!user) {
    return null;
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user.password
  );

  if (!passwordMatches) {
    return null;
  }

  const secret = process.env.JWT_SECRET || "default_secret";

  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role
    },
    secret,
    {
      expiresIn: "1d"
    }
  );

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    }
  };
};