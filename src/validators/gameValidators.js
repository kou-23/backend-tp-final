import z from "zod"

const gameSchema = z.object({
  titulo: z
    .string()
    .trim()
    .min(1, "El título no puede estar vacío")
    .max(150, "El título no puede superar los 150 caracteres"),

  anioLanzamiento: z
    .coerce
    .number()
    .int("El año de lanzamiento debe ser un número entero")
    .min(1970, "El año debe ser posterior a 1970")
    .max(new Date().getFullYear() + 3, "El año de lanzamiento no puede ser tan futuro"),

  genero: z.enum([
    "acción",
    "aventura",
    "rpg",
    "shooter",
    "deportes",
    "estrategia",
    "terror",
    "carreras",
    "indie",
    "simulación",
    "plataformas"
  ], "El género debe estar dentro de las posibilidades válidas"),

  plataformas: z
    .array(z.string().trim().min(1, "La plataforma no puede estar vacía"))
    .min(1, "Debe especificar al menos una plataforma (ej. PC, PS5, Xbox, Switch)"),

  desarrollador: z
    .string()
    .trim()
    .min(1, "El estudio desarrollador es obligatorio")
    .max(100, "El nombre del estudio no puede superar los 100 caracteres"),

  calificacion: z
    .coerce
    .number()
    .min(0, "La calificación mínima es 0")
    .max(10, "La calificación máxima es 10")
    .optional()
    .default(0)
})

export { gameSchema }