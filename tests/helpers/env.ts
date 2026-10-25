// Carrega as variáveis dos serviços locais (geradas por scripts/dev-services.sh).
import { existsSync } from "node:fs";

if (existsSync(".env.test")) process.loadEnvFile(".env.test");
