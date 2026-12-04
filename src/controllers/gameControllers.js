import { Game } from "../models/gameModel.js"
import { HTTP_MESSAGES } from "../constants/index.js"
import { successResponse, errorResponse } from "../utils/index.js"
import mongoose from "mongoose"
import { gameSchema } from "../validators/gameValidators.js"

// ==============================
// FILTRAR VIDEOJUEGOS
// ==============================
const filterGames = async (req, res) => {
  try {
    const {
      titulo,
      genero,
      plataformas,
      desarrollador,
      anio,
      anioDesde,
      anioHasta,
      limite,
      salto
    } = req.query

    const filters = {}

    if (titulo) {
      filters.titulo = new RegExp(titulo, "i")
    }

    if (genero) {
      filters.genero = genero.toLowerCase()
    }

    if (plataformas) {
      filters.plataformas = new RegExp(plataformas, "i")
    }

    if (desarrollador) {
      filters.desarrollador = new RegExp(desarrollador, "i")
    }

    if (anio) {
      filters.anioLanzamiento = Number(anio)
    }

    if (anioDesde || anioHasta) {
      filters.anioLanzamiento = {}
      if (anioDesde) filters.anioLanzamiento.$gte = Number(anioDesde)
      if (anioHasta) filters.anioLanzamiento.$lte = Number(anioHasta)
    }

    const limit = limite ? Number(limite) : 0
    const skip = salto ? Number(salto) : 0

    const games = await Game.find(filters)
      .limit(limit)
      .skip(skip)

    return res.json(
      successResponse(games, "Videojuegos filtrados con éxito")
    )
  } catch (error) {
    console.log(error)
    return res.status(500).json(
      errorResponse(HTTP_MESSAGES.errorObtenerJuegos, error.message)
    )
  }
}

// ==============================
// OBTENER TODOS LOS VIDEOJUEGOS
// ==============================
const getGames = async (req, res) => {
  try {
    const games = await Game.find()

    return res.json(
      successResponse(games, "Videojuegos recuperados con éxito")
    )
  } catch (error) {
    console.log(error)
    return res.status(500).json(
      errorResponse(HTTP_MESSAGES.errorObtenerJuegos, error.message)
    )
  }
}

// ==============================
// OBTENER VIDEOJUEGO POR ID
// ==============================
const getGameById = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json(
        errorResponse("ID inválido, debe tener formato ObjectId")
      )
    }

    const game = await Game.findById(id)

    if (!game) {
      return res.status(404).json(
        errorResponse("El videojuego no se encuentra en la base de datos")
      )
    }

    return res.json(
      successResponse(game, "Videojuego recuperado con éxito")
    )
  } catch (error) {
    console.log(error)
    return res.status(500).json(
      errorResponse(HTTP_MESSAGES.errorObtenerJuegos, error.message)
    )
  }
}

// ==============================
// CREAR VIDEOJUEGO
// ==============================
const postGame = async (req, res) => {
  try {
    const body = req.body

    const validation = gameSchema.safeParse(body)

    if (!validation.success) {
      const errors = validation.error.issues.map(e => ({
        origen: e.path[0],
        mensaje: e.message
      }))

      return res.status(400).json(
        errorResponse("Error de validación", errors)
      )
    }

    const foundGame = await Game.findOne({
      titulo: validation.data.titulo
    })

    if (foundGame) {
      return res.status(409).json(
        errorResponse("El videojuego ya existe en la base de datos")
      )
    }

    const newGame = await Game.create(validation.data)

    return res.status(201).json(
      successResponse(newGame, "Videojuego creado exitosamente")
    )
  } catch (error) {
    console.log(error)

    if (error.name === "ValidationError") {
      return res.status(400).json(
        errorResponse("Error de validación de Mongoose", error.message)
      )
    }

    if (error.code === 11000) {
      return res.status(409).json(
        errorResponse("El videojuego ya existe en la base de datos")
      )
    }

    return res.status(500).json(
      errorResponse(HTTP_MESSAGES.errorCrearJuego, error.message)
    )
  }
}

// ==============================
// ACTUALIZACIÓN COMPLETA (PUT)
// ==============================
const putGame = async (req, res) => {
  try {
    const { id } = req.params
    const body = req.body

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json(
        errorResponse("ID inválido, debe tener formato ObjectId")
      )
    }

    const validation = gameSchema.safeParse(body)

    if (!validation.success) {
      const errors = validation.error.issues.map(e => ({
        origen: e.path[0],
        mensaje: e.message
      }))

      return res.status(400).json(
        errorResponse("Error de validación", errors)
      )
    }

    const foundGame = await Game.findOne({
      titulo: validation.data.titulo,
      _id: { $ne: id }
    })

    if (foundGame) {
      return res.status(409).json(
        errorResponse("Ya existe otro videojuego con ese título")
      )
    }

    const updatedGame = await Game.findByIdAndUpdate(
      id,
      validation.data,
      { new: true, runValidators: true }
    )

    if (!updatedGame) {
      return res.status(404).json(
        errorResponse("El videojuego no se encuentra en la base de datos")
      )
    }

    return res.json(
      successResponse(updatedGame, "Videojuego actualizado con éxito")
    )
  } catch (error) {
    console.log(error)
    return res.status(500).json(
      errorResponse(HTTP_MESSAGES.errorActualizarJuego, error.message)
    )
  }
}

// ==============================
// ACTUALIZACIÓN PARCIAL (PATCH)
// ==============================
const patchGame = async (req, res) => {
  try {
    const { id } = req.params
    const body = req.body

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json(
        errorResponse("ID inválido, debe tener formato ObjectId")
      )
    }

    const validation = gameSchema.partial().safeParse(body)

    if (!validation.success) {
      const errors = validation.error.issues.map(e => ({
        origen: e.path[0],
        mensaje: e.message
      }))

      return res.status(400).json(
        errorResponse("Error de validación", errors)
      )
    }

    if (Object.keys(validation.data).length === 0) {
      return res.status(400).json(
        errorResponse("Debes enviar al menos un campo para actualizar")
      )
    }

    if (validation.data.titulo) {
      const foundGame = await Game.findOne({
        titulo: validation.data.titulo,
        _id: { $ne: id }
      })

      if (foundGame) {
        return res.status(409).json(
          errorResponse("Ya existe otro videojuego con ese título")
        )
      }
    }

    const updatedGame = await Game.findByIdAndUpdate(
      id,
      validation.data,
      { new: true, runValidators: true }
    )

    if (!updatedGame) {
      return res.status(404).json(
        errorResponse("El videojuego no se encuentra en la base de datos")
      )
    }

    return res.json(
      successResponse(updatedGame, "Videojuego actualizado con éxito")
    )
  } catch (error) {
    console.log(error)

    if (error.name === "ValidationError") {
      return res.status(400).json(
        errorResponse("Error de validación de Mongoose", error.message)
      )
    }

    return res.status(500).json(
      errorResponse(HTTP_MESSAGES.errorActualizarJuego, error.message)
    )
  }
}

// ==============================
// ELIMINAR VIDEOJUEGO
// ==============================
const deleteGame = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json(
        errorResponse("ID inválido, debe tener formato ObjectId")
      )
    }

    const deletedGame = await Game.findByIdAndDelete(id)

    if (!deletedGame) {
      return res.status(404).json(
        errorResponse("El videojuego no se encuentra en la base de datos")
      )
    }

    return res.json(
      successResponse(deletedGame, "Videojuego eliminado con éxito")
    )
  } catch (error) {
    console.log(error)
    return res.status(500).json(
      errorResponse(HTTP_MESSAGES.errorEliminarJuego, error.message)
    )
  }
}

export {
  filterGames,
  getGames,
  getGameById,
  postGame,
  putGame,
  patchGame,
  deleteGame
}