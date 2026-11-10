import { LEGAL } from "@/data/legal.js";
import "@/pages/proyecto/Proyecto.css";

export default function Normas() {
  return (
    <>
      <header className="page-head">
        <h1>Normas de la comunidad</h1>
        <p>Bellavista es de todos los vecinos. Estas normas sirven para que siga siendo un sitio agradable.</p>
      </header>

      <div className="card pad prose">
        <h2>1. Trata a los demás como te gustaría que te trataran</h2>
        <p>Se puede discrepar, pero sin insultos, burlas, amenazas ni acoso. No se permite discriminar a nadie por su origen, religión, sexo, orientación, discapacidad, edad o por cualquier otra razón.</p>

        <h2>2. No publiques datos de otras personas</h2>
        <p>Nada de fotos, direcciones, teléfonos ni matrículas de otras personas sin su permiso. Si avisas de un problema en la calle, cuenta el problema, no señales a nadie.</p>

        <h2>3. Cuenta cosas ciertas</h2>
        <p>No difundas bulos ni rumores sobre vecinos, comercios o entidades. Si no estás seguro de algo, dilo.</p>

        <h2>4. Cada cosa en su sitio</h2>
        <ul>
          <li>Las promociones solo las publican los bares y comercios, con su propia cuenta.</li>
          <li>Nada de spam, cadenas, sorteos falsos ni enlaces engañosos.</li>
          <li>Esto no es un tablón de propaganda política. Se puede hablar de lo que pasa en el barrio, pero sin hacer campaña.</li>
        </ul>

        <h2>5. Nada ilegal</h2>
        <p>No se permite vender cosas ilegales, ni publicar contenido sexual, violento o que anime a hacer daño.</p>

        <h2>6. Una persona, una cuenta</h2>
        <p>Usa tu propia cuenta y no te hagas pasar por otra persona. Las cuentas de las entidades solo las llevan quienes las representan. Hay que tener al menos {LEGAL.minAge} años.</p>

        <h2>Qué pasa si alguien no las cumple</h2>
        <ul>
          <li>Cualquier vecino puede denunciar una publicación o un comentario con el botón de la bandera.</li>
          <li>Lo que recibe varias denuncias se oculta hasta que lo revisa un moderador.</li>
          <li>Los moderadores pueden ocultar o borrar lo que no cumpla estas normas. Si lo hacen, te avisamos por correo y te contamos por qué.</li>
          <li>Si alguien las incumple a menudo o de forma grave, se le puede silenciar la cuenta unos días o bloquearla.</li>
        </ul>
        <p>Los moderadores son vecinos voluntarios. Si crees que se han equivocado contigo, escribe a {LEGAL.email} y lo revisaremos.</p>
      </div>
    </>
  );
}
