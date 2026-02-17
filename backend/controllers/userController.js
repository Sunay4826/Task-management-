import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";
import { isValidEmail } from "../utils/validation.js";

export const getUserProfile = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

export const updateUserProfile = async (req, res, next) => {
  try {
    const name = req.body?.name?.trim();
    const email = req.body?.email?.trim().toLowerCase();
    const password = req.body?.password;

    if (!name && !email && !password) {
      res.status(400);
      throw new Error("Provide at least one field to update");
    }

    if (name && name.length < 2) {
      res.status(400);
      throw new Error("Name must be at least 2 characters");
    }

    if (email && !isValidEmail(email)) {
      res.status(400);
      throw new Error("Please provide a valid email");
    }

    if (password && password.length < 6) {
      res.status(400);
      throw new Error("Password must be at least 6 characters");
    }

    const existing = await prisma.user.findUnique({ where: { id: req.user } });
    if (!existing) {
      res.status(404);
      throw new Error("User not found");
    }

    if (email && email !== existing.email) {
      const emailTaken = await prisma.user.findUnique({ where: { email } });
      if (emailTaken) {
        res.status(409);
        throw new Error("Email already in use");
      }
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (password) updateData.password = await bcrypt.hash(password, 10);

    const updated = await prisma.user.update({
      where: { id: req.user },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return res.status(200).json({
      message: "Profile updated successfully",
      user: updated
    });
  } catch (error) {
    next(error);
  }
};
