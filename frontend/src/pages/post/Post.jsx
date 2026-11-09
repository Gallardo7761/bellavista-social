import { getPost } from "@/api/index.js";
import { Icon } from "@/components/ui/Icon.jsx";
import EmptyState from "@/components/ui/EmptyState.jsx";
import Loading from "@/components/ui/Loading.jsx";
import PostCard from "@/components/posts/PostCard.jsx";
import { useData } from "@/lib/useData.js";

export default function Post({ arg }) {
  const { data: post, loading } = useData(() => getPost(arg), [arg]);

  return (
    <>
      <a className="back" href="#/inicio"><Icon name="back" />Volver al inicio</a>
      {loading && <Loading />}
      {!loading && !post && (
        <EmptyState
          icon="comment"
          title="Esta publicación ya no existe"
          text="Puede que su autor la haya borrado."
          action={<a className="btn btn-primary" href="#/inicio"><span className="txt">Ir al inicio</span></a>}
        />
      )}
      {post && <PostCard post={post} expanded />}
    </>
  );
}
