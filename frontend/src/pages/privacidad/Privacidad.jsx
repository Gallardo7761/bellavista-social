import Commitments from "@/components/ui/Commitments.jsx";
import { LEGAL } from "@/data/legal.js";
import "@/pages/proyecto/Proyecto.css";

export default function Privacidad() {
  return (
    <>
      <header className="page-head">
        <h1>Política de privacidad</h1>
        <p>Qué datos guarda Bellavista, para qué y cómo puedes borrarlos. Actualizada el {LEGAL.updated}.</p>
      </header>

      <Commitments link={false} />

      <div className="card pad prose">
        <h2>Quién está detrás</h2>
        <p>Bellavista es un proyecto vecinal independiente y sin ánimo de lucro. No tiene relación con el Ayuntamiento de Sevilla ni con el Distrito Bellavista-La Palmera.</p>
        <p>El responsable de tus datos es <a href={LEGAL.controller_link}>{LEGAL.controller}</a>. Para cualquier cosa sobre ellos escribe a {LEGAL.email}.</p>

        <h2>Qué guardamos y para qué</h2>
        <ul>
          <li><b>Tu correo</b>, para saber qué cuenta es la tuya, enviarte el enlace para entrar, avisarte si se cancela una actividad que marcaste con «Me interesa» y contarte por qué, si un moderador oculta o borra algo tuyo. No se enseña a nadie.</li>
          <li><b>Si entras con Google</b>, el número que Google da a tu cuenta, tu nombre y tu correo. No pedimos acceso a nada más de tu cuenta de Google.</li>
          <li><b>Tu perfil</b>: el nombre con el que te ven los vecinos y, si quieres, una foto, una descripción y tu zona del barrio.</li>
          <li><b>Lo que haces en la web</b>: publicaciones, comentarios, actividades, me gusta, apoyos y a quién sigues. Todo esto es público dentro de Bellavista.</li>
          <li><b>Las fotos que subes</b>, sin la ubicación ni los datos de la cámara, que se quitan al subirlas, y reducidas de tamaño. Las que subas y no llegues a publicar se borran al día siguiente.</li>
          <li><b>Tus preferencias</b>, como la letra grande o el modo oscuro.</li>
          <li><b>Las denuncias que hagas.</b> Quién ha denunciado solo lo ven los moderadores.</li>
          <li><b>Los enlaces para entrar</b>, guardados de forma que nadie pueda leerlos. Se borran en menos de un día.</li>
          <li><b>Registros técnicos del servidor</b> (dirección IP, fecha y página pedida), solo para detectar abusos y errores. Se borran a los {LEGAL.logDays} días.</li>
        </ul>
        <p>Usamos estos datos únicamente porque hacen falta para que tengas cuenta y puedas usar la web. Nunca para otra cosa.</p>

        <h2>Lo que no hacemos</h2>
        <ul>
          <li>No vendemos ni cedemos tus datos a nadie.</li>
          <li>No hay publicidad, ni ventanas emergentes, ni contenido patrocinado.</li>
          <li>No medimos lo que haces: no hay analíticas, ni estadísticas de uso, ni píxeles de seguimiento.</li>
          <li>No creamos perfiles con tus gustos ni con lo que miras.</li>
        </ul>

        <h2>Con quién se comparten</h2>
        <p>Con nadie, salvo los servicios imprescindibles para que la web funcione:</p>
        <ul>
          <li><b>Google</b>, solo si eliges entrar con Google. Google sabrá que has entrado en Bellavista.</li>
          <li><b>{LEGAL.mailProvider}</b>, que envía los correos con el enlace para entrar. Solo recibe tu dirección y el mensaje.</li>
          <li><b>{LEGAL.storageProvider}</b>, donde se guardan las fotos que subes y las copias de seguridad cifradas. Sus servidores están en {LEGAL.storageLocation}, dentro de la Unión Europea.</li>
          <li><b>OpenStreetMap</b>: al abrir el mapa, tu navegador descarga los planos de sus servidores, que ven tu dirección IP como cualquier web que visitas.</li>
        </ul>
        <p>Las cuentas y todo lo demás se guardan en un servidor {LEGAL.serverLocation}.</p>

        <h2>Cookies</h2>
        <p>Bellavista no usa cookies. Tu navegador guarda tu sesión y tus preferencias en su almacenamiento local, solo para que la web funcione. No sirven para seguirte y desaparecen al cerrar sesión o al borrar los datos del navegador.</p>

        <h2>Cuánto tiempo</h2>
        <p>Mientras tengas cuenta. Si borras una publicación, un comentario o una actividad, desaparece al momento para todo el mundo y se borra del todo a los {LEGAL.deletedDays} días; ese margen sirve para revisar denuncias. Si borras tu cuenta, se borra al momento todo lo tuyo: perfil, publicaciones, comentarios, fotos y denuncias. Las copias de seguridad se renuevan como mucho cada {LEGAL.backupDays} días, así que pasado ese tiempo tampoco quedará nada allí.</p>

        <h2>Tus derechos</h2>
        <ul>
          <li>Puedes ver y cambiar tus datos desde <a href="#/perfil">tu perfil</a>, y borrar tu cuenta desde ahí mismo.</li>
          <li>Si quieres una copia de tus datos, corregir algo que no puedas cambiar tú o que dejemos de usarlos, escribe a {LEGAL.email}.</li>
          <li>Si crees que no hemos tratado bien tus datos, puedes reclamar ante la <a href="https://www.aepd.es" rel="noreferrer" target="_blank">Agencia Española de Protección de Datos</a>.</li>
        </ul>

        <h2>Edad</h2>
        <p>Para tener cuenta hay que tener al menos {LEGAL.minAge} años.</p>

        <h2>Denunciar contenido</h2>
        <p>Si algo de lo publicado incumple las <a href="#/normas">normas de la comunidad</a>: insulta, acosa, muestra datos de alguien sin permiso o puede ser ilegal, pulsa el botón de la bandera que hay en cada publicación y comentario. Los moderadores lo revisarán, y quien lo publicó no sabrá quién lo ha denunciado. Si algo recibe varias denuncias, se oculta hasta que lo revisen. A quien incumpla las normas se le puede silenciar la cuenta durante un tiempo o bloquearla. Si es urgente o no tienes cuenta, escribe a {LEGAL.email}.</p>

        <h2>Cambios</h2>
        <p>Si cambia algo importante de esta política, lo avisaremos en la web antes de que se aplique.</p>
      </div>
    </>
  );
}
