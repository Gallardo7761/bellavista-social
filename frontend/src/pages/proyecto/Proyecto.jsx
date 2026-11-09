import "./Proyecto.css";

export default function Proyecto() {
  return (
    <>
      <header className="page-head">
        <h1>Sobre el proyecto</h1>
        <p>Una red social pequeña, local y pública para Bellavista.</p>
      </header>
      <div className="card pad prose">
        <p>Hoy la vida del barrio está repartida entre grupos de WhatsApp, páginas de Facebook y carteles en los bares. Los avisos del Distrito no llegan a todo el mundo y las propuestas vecinales se pierden. Esta plataforma lo reúne en un solo sitio, sin publicidad y sin algoritmos que decidan qué ves.</p>
        <h2>Pensada para todos los vecinos</h2>
        <ul>
          <li>Se parece a lo que la gente ya usa, así que no hay que aprender nada nuevo.</li>
          <li>Letra grande con un solo botón, y modo claro u oscuro.</li>
          <li>Botones con texto, no solo iconos. Nada escondido detrás de gestos.</li>
          <li>Se usa con lector de pantalla y con teclado.</li>
        </ul>
        <h2>Quién la usa</h2>
        <ul>
          <li><b>Vecinos</b>: avisos, perdidos y encontrados, problemas de la calle y propuestas.</li>
          <li><b>Asociaciones, hermandades y clubes</b>: agenda, convocatorias y voluntariado.</li>
          <li><b>Bares y comercios</b>: ficha verificada en el mapa, horarios y ofertas.</li>
          <li><b>El Distrito</b>: avisos oficiales, seguimiento de problemas y propuestas que llegan a la Junta Municipal con 300 apoyos.</li>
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
          <li><b>Fase 2, todo el Distrito:</b> abrir al resto de barrios de Bellavista-La Palmera. Necesita alojamiento municipal o subvencionado, y un servidor de teselas de mapa propio.</li>
          <li><b>Fase 3, integración:</b> conectar los avisos con los servicios municipales y la agenda oficial.</li>
        </ul>
        <h2>Qué pedimos al Distrito</h2>
        <ul>
          <li>Una cuenta oficial verificada para publicar avisos.</li>
          <li>Infraestructura (alojamiento y copias de seguridad) cuando el uso crezca más allá del piloto.</li>
          <li>Difusión entre asociaciones y comercios del barrio.</li>
        </ul>
      </div>
    </>
  );
}
