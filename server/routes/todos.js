import { Router } from "express";

import { getTodos, createTodo, updateTodo, updateTodoDone, deleteTodo } from "../controllers/todosController";

// The dashboard to-do list
const router = Router();

router.get("/", getTodos);
router.post("/", createTodo);
router.put("/:id", updateTodo);
router.patch("/:id/done", updateTodoDone);
router.delete("/:id", deleteTodo);

export default router;
