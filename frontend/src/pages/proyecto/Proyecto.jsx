import Commitments from "@/components/ui/Commitments.jsx";
import "./Proyecto.css";

export default function Proyecto() {
  return (
    <>
      <header className="page-head">
        <h1>Sobre el proyecto</h1>
        <p>Una red social pequeña, local y pública para Bellavista.</p>
      </header>
      <Commitments />
      <div className="card pad prose">
        <p>Hoy la vida del barrio está repartida entre grupos de WhatsApp, páginas de Facebook y carteles en los bares. Los avisos no llegan a todo el mundo y las propuestas vecinales se pierden. Esta plataforma lo reúne en un solo sitio, sin publicidad y sin algoritmos que decidan qué ves.</p>
        <p>Es un proyecto vecinal independiente y sin ánimo de lucro. No tiene relación con el Ayuntamiento de Sevilla ni con el Distrito.</p>
        <h2>Pensada para todos los vecinos</h2>
        <ul>
          <li>Se parece a lo que la gente ya usa, así que no hay que aprender nada nuevo.</li>
          <li>Letra grande con un solo botón, y modo claro u oscuro.</li>
          <li>Botones con texto, no solo iconos. Nada escondido detrás de gestos.</li>
          <li>Se usa con lector de pantalla y con teclado.</li>
          <li>Sin contraseñas: se entra con la cuenta de Google o con un enlace que llega al correo.</li>
        </ul>
        <h2>Quién la usa</h2>
        <ul>
          <li><b>Vecinos</b>: avisos, perdidos y encontrados, problemas de la calle y propuestas.</li>
          <li><b>Asociaciones, hermandades y clubes</b>: agenda, convocatorias y voluntariado.</li>
          <li><b>Bares y comercios</b>: ficha verificada en el mapa, horarios y ofertas.</li>
        </ul>
        <h2>Cómo está hecha</h2>
        <ul>
          <li>Web en React, instalable en el móvil, ligera y sin publicidad.</li>
          <li>Mapa con OpenStreetMap y Leaflet: datos abiertos, sin licencias de pago.</li>
          <li>Hoy funciona en un único servidor propio.</li>
        </ul>
        <h2>Cómo crecería</h2>
        <ul>
          <li><b>Fase 1, piloto en Bellavista.</b></li>
          <li><b>Fase 2, barrios vecinos:</b> abrir al resto de barrios de Bellavista-La Palmera. Necesita más servidor y un servidor de teselas de mapa propio.</li>
        </ul>
        <h2>Cómo ayudar</h2>
        <ul>
          <li>Si llevas una asociación, hermandad, club o comercio, publica aquí tus actividades y avisos.</li>
          <li>Cuéntaselo a tus vecinos, sobre todo a quien no se entera de lo que pasa en el barrio.</li>
          <li>Echa una mano moderando: revisar denuncias lleva poco tiempo si somos varios.</li>
          <li>Y sobre todo, sigue las <a href="#/normas">normas de la comunidad</a>.</li>
        </ul>
      </div>
    </>
  );
}
