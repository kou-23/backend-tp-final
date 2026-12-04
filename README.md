# API REST - Gestión de Videojuegos

Trabajo Práctico Final de desarrollo backend. Es una API REST hecha con **Node.js**, **Express** y **MongoDB** que permite gestionar un catálogo de videojuegos (CRUD completo), con validaciones usando **Zod** y autenticación de usuarios mediante **JWT**.

## Tecnologías usadas

* Node.js & Express
* MongoDB & Mongoose
* Zod (validación de datos)
* JSON Web Token (JWT) & Bcrypt (autenticación y encriptación)
* Dotenv & CORS

## Cómo levantar el proyecto

1. Clonar el repositorio e instalar las dependencias:
   ```bash
   npm install
   ```

2. Crear un archivo `.env` en la raíz del proyecto (usando `.env.example` de guía) con las siguientes variables:
   ```env
   PORT=3000
   URI_DB=mongodb://localhost:27017/videojuegos_db
   JWT_SECRET=una_clave_secreta
   ```

3. Iniciar el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```

## Endpoints principales

### Usuarios (`/users`)
* `POST /users/register` - Registra un usuario nuevo (`name`, `email`, `password`).
* `POST /users/login` - Inicia sesión y devuelve el token JWT.
* `GET /users` - Lista los usuarios registrados *(requiere Bearer Token)*.

### Videojuegos (`/games`)
*Nota: Todas las rutas de `/games` requieren enviar el header `Authorization: Bearer <token>`.*

* `GET /games` - Devuelve todos los videojuegos.
* `GET /games/:id` - Busca un videojuego por su ID.
* `GET /games/search` - Filtra videojuegos por query params (ej: `?genero=shooter&anioDesde=2020`).
* `POST /games` - Crea un videojuego nuevo.
* `PUT /games/:id` - Actualiza todos los datos de un videojuego.
* `PATCH /games/:id` - Actualiza parcialmente un videojuego.
* `DELETE /games/:id` - Elimina un videojuego por su ID.

### Ejemplo de JSON para registrar un usuario (`POST /users/register`)

```json
{
  "name": "Franco",
  "email": "franco@test.com",
  "password": "password123"
}
```

### Ejemplo de JSON para crear un juego (`POST /games`)

```json
{
  "titulo": "Counter-Strike 2",
  "anioLanzamiento": 2023,
  "genero": "shooter",
  "plataformas": ["PC"],
  "desarrollador": "Valve",
  "calificacion": 9
}
```