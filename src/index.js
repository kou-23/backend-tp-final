import express from "express"
import cors from "cors"
import nodemailer from "nodemailer"
import { gamesRouter } from "./routes/gameRouter.js"
import { usersRouter } from "./routes/usersRouter.js"
import { connectMongoDb } from "./config/connectMongoDb.js"
import { authMiddleware } from "./middleware/authMiddleware.js"
import dotenv from "dotenv"
dotenv.config()

const PORT = process.env.PORT || 3000
const URI_DB = process.env.URI_DB
const GMAIL_USER = process.env.GMAIL_USER
const GMAIL_PASS = process.env.GMAIL_PASS

const transporter = GMAIL_USER && GMAIL_PASS
  ? nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_PASS
      }
    })
  : null

const sendErrorEmail = async (err, req) => {
  if (!transporter) return
  await transporter.sendMail({
    from: '"Alertas API" <api-games>',
    to: GMAIL_USER,
    subject: `Error en la API: ${err.message}`,
    html: `
      <h2>Se detectó un error</h2>
      <p><b>Fecha:</b> ${new Date().toLocaleString("es-AR")}</p>
      <p><b>Ruta:</b> ${req.method} ${req.originalUrl}</p>
      <p><b>Mensaje:</b> ${err.message}</p>
      <pre>${err.stack}</pre>
    `
  })
}

const errorMailMiddleware = (err, req, res, next) => {
  console.log(err)

  sendErrorEmail(err, req).catch(mailError => {
    console.error("No se pudo enviar el email de error", mailError.message)
  })

  if (res.headersSent) return next(err)

  res.status(err.status || 500).json({ error: "Error interno del servidor" })
}

const app = express()
app.use(express.json())
app.use(cors())

app.get("/", (req, res) => {
  res.json({
    status: {
      ok: true,
      description: "API REST de Videojuegos operativa"
    }
  })
})

app.use("/games", authMiddleware, gamesRouter)
app.use("/users", usersRouter)

app.use(errorMailMiddleware)

app.listen(PORT, () => {
  connectMongoDb(URI_DB)
  console.log(`Servidor en escucha por el puerto http://localhost:${PORT}`)
})