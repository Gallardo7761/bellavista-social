import { useState } from "react";
import { uploadPhoto } from "@/api/index.js";
import { Icon } from "@/components/ui/Icon.jsx";
import "./PhotoPicker.css";

export default function PhotoPicker({ photos, onChange, max = 4, onError }) {
  const [uploading, setUploading] = useState(false);

  async function add(e) {
    const files = [...e.target.files].slice(0, max - photos.length);
    e.target.value = "";
    setUploading(true);
    let next = photos;
    try {
      for (const file of files) {
        next = [...next, await uploadPhoto(file)];
        onChange(next);
      }
    } catch (err) {
      onError(err.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="field">
      <span>Fotos <small>(si quieres, hasta {max})</small></span>
      <div className="photo-picker">
        {photos.map(p => (
          <div key={p.id} className="thumb">
            <img src={p.url} alt="" />
            <button type="button" className="icon-btn" aria-label="Quitar foto" onClick={() => onChange(photos.filter(x => x.id !== p.id))}>
              <Icon name="close" />
            </button>
          </div>
        ))}
        {photos.length < max && (
          <label className={`add-photo ${uploading ? "busy" : ""}`}>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={add} disabled={uploading} />
            <Icon name="camera" />
            <span className="txt">{uploading ? "Subiendo…" : "Añadir"}</span>
          </label>
        )}
      </div>
      <small>Al subirlas se les quita la ubicación y los datos de la cámara.</small>
    </div>
  );
}
