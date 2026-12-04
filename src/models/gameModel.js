import mongoose from "mongoose"

const gameSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  anioLanzamiento: {
    type: Number,
    required: true
  },
  genero: {
    type: String,
    required: true
  },
  plataformas: {
    type: [String],
    required: true
  },
  desarrollador: {
    type: String,
    required: true,
    trim: true
  },
  calificacion: {
    type: Number,
    min: 0,
    max: 10,
    default: 0
  }
}, {
  versionKey: false,
  timestamps: true
})

const Game = mongoose.model("Game", gameSchema)

export { Game }