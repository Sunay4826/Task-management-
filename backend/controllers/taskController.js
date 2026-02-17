import prisma from "../config/prisma.js";
import { fromTaskStatusEnum, toTaskStatusEnum } from "../utils/validation.js";

const serializeTask = (task) => ({
  ...task,
  status: fromTaskStatusEnum(task.status)
});

export const createTask = async (req, res, next) => {
  try {
    const title = req.body?.title?.trim();
    const description = req.body?.description?.trim() || "";
    const status = req.body?.status;

    if (!title) {
      res.status(400);
      throw new Error("Task title is required");
    }

    const statusEnum = toTaskStatusEnum(status) || "PENDING";

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: statusEnum,
        userId: req.user
      }
    });

    return res.status(201).json(serializeTask(task));
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { userId: req.user },
      orderBy: { createdAt: "desc" }
    });

    return res.status(200).json(tasks.map(serializeTask));
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const title = req.body?.title?.trim();
    const description = req.body?.description;
    const status = req.body?.status;

    const existingTask = await prisma.task.findFirst({ where: { id, userId: req.user } });
    if (!existingTask) {
      res.status(404);
      throw new Error("Task not found");
    }

    const updateData = {};

    if (typeof title === "string") {
      if (!title) {
        res.status(400);
        throw new Error("Task title cannot be empty");
      }
      updateData.title = title;
    }

    if (typeof description === "string") {
      updateData.description = description.trim();
    }

    if (typeof status === "string") {
      const statusEnum = toTaskStatusEnum(status);
      if (!statusEnum) {
        res.status(400);
        throw new Error("Status must be pending or completed");
      }
      updateData.status = statusEnum;
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updateData
    });

    return res.status(200).json(serializeTask(updatedTask));
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingTask = await prisma.task.findFirst({ where: { id, userId: req.user } });
    if (!existingTask) {
      res.status(404);
      throw new Error("Task not found");
    }

    await prisma.task.delete({ where: { id } });

    return res.status(200).json({ message: "Task deleted successfully" });
  } catch (error) {
    next(error);
  }
};
