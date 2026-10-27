import type { Dictionary } from "../dictionary";
import { api } from "./api";
import { app } from "./app";
import { common } from "./common";
import { landing } from "./landing";
import { legal } from "./legal";
import { share } from "./share";

export const en: Dictionary = { common, landing, app, share, legal, api };
