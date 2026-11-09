import { Icon } from "@/components/ui/Icon.jsx";
import "./Verified.css";

export default function Verified() {
  return (
    <span className="verified" title="Cuenta verificada">
      <Icon name="check" />
      <span className="sr-only">Verificado</span>
    </span>
  );
}
