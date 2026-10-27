import { api } from "./api";
import { app } from "./app";
import { common } from "./common";
import { landing } from "./landing";
import { legal } from "./legal";
import { share } from "./share";

// O português é a referência: o tipo do dicionário sai daqui, e o inglês precisa ter a mesma forma.
export const pt = { common, landing, app, share, legal, api };
