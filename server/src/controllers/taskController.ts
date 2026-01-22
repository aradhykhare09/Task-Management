import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import prisma from '../utils/prisma';
import { z } from 'zod';

const createTaskSchema = z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']).optional(),
});

const updateTaskSchema = z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']).optional(),
});

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { title, description, status } = createTaskSchema.parse(req.body);
        const userId = req.user!.userId;

        const task = await prisma.task.create({
            data: {
                title,
                description,
                status: status || 'TODO',
                userId,
            },
        });

        res.status(201).json(task);
    } catch (error: any) {
        res.status(400).json({ message: error.message || 'Failed to create task' });
    }
};

export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;
        const { page = 1, limit = 10, status, search } = req.query;

        const skip = (Number(page) - 1) * Number(limit);
        const take = Number(limit);

        const where: any = { userId };
        if (status) where.status = status;
        if (search) where.title = { contains: String(search) }; // SQLite case-insensitive depends on collation, strict "contains" here

        const [tasks, total] = await prisma.$transaction([
            prisma.task.findMany({
                where,
                skip,
                take,
                orderBy: { createdAt: 'desc' },
            }),
            prisma.task.count({ where }),
        ]);

        res.json({
            data: tasks,
            meta: {
                total,
                page: Number(page),
                limit: Number(limit),
                totalPages: Math.ceil(total / Number(limit)),
            },
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message || 'Failed to fetch tasks' });
    }
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string; // Explicitly cast to string
        const userId = req.user!.userId;
        const data = updateTaskSchema.parse(req.body);

        const task = await prisma.task.findFirst({ where: { id, userId } });
        if (!task) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }

        const updatedTask = await prisma.task.update({
            where: { id },
            data,
        });

        res.json(updatedTask);
    } catch (error: any) {
        res.status(400).json({ message: error.message || 'Failed to update task' });
    }
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string; // Explicitly cast to string
        const userId = req.user!.userId;

        const task = await prisma.task.findFirst({ where: { id, userId } });
        if (!task) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }

        await prisma.task.delete({ where: { id } });

        res.json({ message: 'Task deleted successfully' });
    } catch (error: any) {
        res.status(500).json({ message: error.message || 'Failed to delete task' });
    }
};
