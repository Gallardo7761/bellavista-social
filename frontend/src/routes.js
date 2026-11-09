import { lazy } from "react";
import Inicio from "@/pages/inicio/Inicio.jsx";
import Agenda from "@/pages/agenda/Agenda.jsx";
import Distrito from "@/pages/distrito/Distrito.jsx";
import Barrio from "@/pages/barrio/Barrio.jsx";
import Historia from "@/pages/historia/Historia.jsx";
import Proyecto from "@/pages/proyecto/Proyecto.jsx";
import Post from "@/pages/post/Post.jsx";
import Buscar from "@/pages/buscar/Buscar.jsx";
import Perfil from "@/pages/perfil/Perfil.jsx";

const Mapa = lazy(() => import("@/pages/mapa/Mapa.jsx"));

export const ROUTES = [
  { id: "inicio", title: "Inicio", page: Inicio, nav: { label: "Inicio", icon: "home" } },
  { id: "agenda", title: "Agenda", page: Agenda, nav: { label: "Agenda", icon: "calendar" } },
  { id: "mapa", title: "Mapa", page: Mapa, nav: { label: "Mapa", icon: "map" }, wide: true },
  { id: "distrito", title: "Distrito", page: Distrito, nav: { label: "Distrito", icon: "building" } },
  { id: "barrio", title: "El barrio", page: Barrio, nav: { label: "Barrio", icon: "people" } },
  { id: "historia", title: "Historia", page: Historia, parent: "barrio" },
  { id: "proyecto", title: "El proyecto", page: Proyecto, parent: "barrio" },
  { id: "post", title: "Publicación", page: Post, parent: "inicio" },
  { id: "buscar", title: "Buscar", page: Buscar },
  { id: "perfil", title: "Tu perfil", page: Perfil },
];

export const NAV = ROUTES.filter(r => r.nav);
