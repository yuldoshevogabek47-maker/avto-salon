import { Router } from "express";
import { asyncHandler } from "../lib/utils.js";

export default function brendRoutes({ prisma }) {
  const r = Router();
  r.get("/", asyncHandler(async (req, res) => {
    const brendlar = await prisma.brend.findMany({ orderBy: { nom: "asc" } });
    res.json(brendlar);
  }));
  return r;
}
