import {createContext} from "react";
import type {Listening} from "./spotify";
import type {Song} from "./songs";
export type Station={listening:Listening;song:Song};
export const ListeningContext=createContext<(station:Station|null)=>void>(()=>{});
