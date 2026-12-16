import dotenv from "dotenv";
import path from "path";

// Carga .env de server/ o de la raíz del proyecto sin importar desde dónde se ejecute npm/tsx.
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
