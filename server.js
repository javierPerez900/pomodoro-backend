import { createApp } from "./src/createApp.js";
import { env } from "./src/config/env.js";

const app = createApp();

// En Vercel no se llama a listen: la plataforma maneja las peticiones
if (!env.isVercel) {
  app.listen(env.port, () => {
    console.log(`Servidor escuchando en http://localhost:${env.port}`);
  });
}

export default app;
