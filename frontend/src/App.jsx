import { Suspense, useEffect, useState } from "react";
import { useRoute, go } from "@/lib/router.js";
import { toast } from "@/lib/toast.js";
import { getSession } from "@/lib/session.js";
import TopBar from "@/components/layout/TopBar.jsx";
import BottomNav from "@/components/layout/BottomNav.jsx";
import LeftSidebar from "@/components/layout/LeftSidebar.jsx";
import RightSidebar from "@/components/layout/RightSidebar.jsx";
import Composer from "@/components/posts/Composer.jsx";
import Loading from "@/components/ui/Loading.jsx";
import Toast from "@/components/ui/Toast.jsx";
import Fab from "@/components/ui/Fab.jsx";
import ReportDialog from "@/components/ui/ReportDialog.jsx";
import "./App.css";

const STAY_AFTER_PUBLISH = ["inicio", "mejoras"];

export default function App() {
  const { route, arg, params } = useRoute();
  const [composer, setComposer] = useState({ open: false, kind: "vecinal" });
  const Page = route.page;
  const section = route.parent || route.id;

  useEffect(() => {
    document.title = `${route.title} · Bellavista`;
  }, [route]);

  function openComposer(kind = "vecinal") {
    if (!getSession()) {
      toast("Entra para publicar. No hace falta contraseña");
      go("entrar");
      return;
    }
    setComposer({ open: true, kind });
  }
  const closeComposer = () => setComposer(c => ({ ...c, open: false }));

  function onPublished(post) {
    closeComposer();
    if (!STAY_AFTER_PUBLISH.includes(route.id)) go("inicio");
    toast("Publicado. Ya lo pueden ver tus vecinos");
  }

  function skipToContent(e) {
    e.preventDefault();
    document.getElementById("contenido").focus();
  }

  return (
    <>
      <a className="skip" href="#contenido" onClick={skipToContent}>Saltar al contenido</a>
      <TopBar section={section} />
      <div className={`layout ${route.wide ? "wide" : ""}`}>
        {!route.wide && <LeftSidebar onCompose={openComposer} />}
        <main id="contenido" tabIndex={-1}>
          <div className="page" key={route.id + (arg || "")}>
            <Suspense fallback={<Loading />}>
              <Page arg={arg} params={params} onCompose={openComposer} />
            </Suspense>
          </div>
        </main>
        {!route.wide && <RightSidebar />}
      </div>
      <Fab onClick={() => openComposer()} />
      <BottomNav section={section} />
      <Composer open={composer.open} initialKind={composer.kind} onClose={closeComposer} onPublished={onPublished} />
      <ReportDialog />
      <Toast />
    </>
  );
}
