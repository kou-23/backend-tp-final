import { Router } from "express"
import {
  deleteGame,
  filterGames,
  getGameById,
  getGames,
  patchGame,
  postGame,
  putGame
} from "../controllers/gameControllers.js"

const gamesRouter = Router()

gamesRouter.get("/search", filterGames)
gamesRouter.get("/", getGames)
gamesRouter.get("/:id", getGameById)
gamesRouter.post("/", postGame)
gamesRouter.put("/:id", putGame)
gamesRouter.patch("/:id", patchGame)
gamesRouter.delete("/:id", deleteGame)

export { gamesRouter }