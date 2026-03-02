import { Request, Response } from 'express';
import Rule from '../models/Rule';

export const getRules = async (req: Request, res: Response) => {
    const rules = await Rule.find().sort({ created_at: -1 });
    res.json(rules);
};

export const createRule = async (req: Request, res: Response) => {
    const rule = new Rule(req.body);
    await rule.save();
    res.status(201).json(rule);
};

export const deleteRule = async (req: Request, res: Response) => {
    await Rule.findByIdAndDelete(req.params.id);
    res.status(204).send();
};
