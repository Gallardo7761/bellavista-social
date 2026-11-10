import { lazy } from "react";
import Inicio from "@/pages/inicio/Inicio.jsx";
import Agenda from "@/pages/agenda/Agenda.jsx";
import Mejoras from "@/pages/mejoras/Mejoras.jsx";
import Barrio from "@/pages/barrio/Barrio.jsx";
import Historia from "@/pages/historia/Historia.jsx";
import Proyecto from "@/pages/proyecto/Proyecto.jsx";
import Post from "@/pages/post/Post.jsx";
import Buscar from "@/pages/buscar/Buscar.jsx";
import Perfil from "@/pages/perfil/Perfil.jsx";
import Entrar from "@/pages/entrar/Entrar.jsx";
import Privacidad from "@/pages/privacidad/Privacidad.jsx";
import Moderacion from "@/pages/moderacion/Moderacion.jsx";
import NuevaActividad from "@/pages/nueva-actividad/NuevaActividad.jsx";
import Entidades from "@/pages/entidades/Entidades.jsx";
import Entidad from "@/pages/entidad/Entidad.jsx";
import Normas from "@/pages/normas/Normas.jsx";

const Mapa = lazy(() => import("@/pages/mapa/Mapa.jsx"));

export const ROUTES = [
  { id: "inicio", title: "Inicio", page: Inicio, nav: { label: "Inicio", icon: "home" } },
  { id: "agenda", title: "Agenda", page: Agenda, nav: { label: "Agenda", icon: "calendar" } },
  { id: "mapa", title: "Mapa", page: Mapa, nav: { label: "Mapa", icon: "map" }, wide: true },
  { id: "mejoras", title: "Mejoras", page: Mejoras, nav: { label: "Mejoras", icon: "lightbulb" } },
  { id: "barrio", title: "El barrio", page: Barrio, nav: { label: "Barrio", icon: "people" } },
  { id: "historia", title: "Historia", page: Historia, parent: "barrio" },
  { id: "proyecto", title: "El proyecto", page: Proyecto, parent: "barrio" },
  { id: "post", title: "Publicación", page: Post, parent: "inicio" },
  { id: "buscar", title: "Buscar", page: Buscar },
  { id: "perfil", title: "Tu perfil", page: Perfil },
  { id: "entrar", title: "Entrar", page: Entrar },
  { id: "privacidad", title: "Privacidad", page: Privacidad, parent: "barrio" },
  { id: "moderacion", title: "Moderación", page: Moderacion },
  { id: "nueva-actividad", title: "Nueva actividad", page: NuevaActividad, parent: "agenda" },
  { id: "entidades", title: "Tus entidades", page: Entidades, parent: "barrio" },
  { id: "entidad", title: "Entidad", page: Entidad, parent: "barrio" },
  { id: "normas", title: "Normas de la comunidad", page: Normas, parent: "barrio" },
];

export const NAV = ROUTES.filter(r => r.nav);
