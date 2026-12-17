// Configuración central del backend. Los valores salen de variables de entorno (archivo backend/.env)
// y, si no existen, se usan valores por defecto pensados para XAMPP en tu computadora.
import 'dotenv/config'; // carga el archivo .env en process.env
export const config = {
  db: {
    host: process.env.DB_HOST ?? '127.0.0.1',       // dónde está MySQL
    port: Number(process.env.DB_PORT ?? 3306),       // puerto de MySQL (XAMPP usa 3306)
    user: process.env.DB_USER ?? 'root',             // usuario de MySQL
    password: process.env.DB_PASSWORD ?? '',         // contraseña (en XAMPP suele estar vacía)
    database: process.env.DB_NAME ?? 'garden_wall',  // nombre de la base de datos
  },
  puerto: Number(process.env.PORT ?? 3001),          // puerto donde escucha la API
  origen: process.env.CORS_ORIGIN ?? 'http://localhost:5173', // URL del frontend que puede llamar a la API
  jwtSecreto: process.env.JWT_SECRET ?? 'clave-de-desarrollo-cambiala', // clave para firmar los tokens de sesión
  jwtExpira: '8h',                                   // la sesión dura 8 horas
};

