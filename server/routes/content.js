import { Router } from "express";

import { getPage, getCollection, getPosts } from "../controllers/contentController";

// Site text from Cosmic
const router = Router();

router.get("/pages/:key", getPage);
router.get("/collections/:key", getCollection);
router.get("/posts", getPosts);

export default router;
