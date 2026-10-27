import type { Dictionary } from "../dictionary";
import { api } from "./api";
import { app } from "./app";
import { common } from "./common";
import { landing } from "./landing";
import { share } from "./share";

export const en: Dictionary = { common, landing, app, share, api };
