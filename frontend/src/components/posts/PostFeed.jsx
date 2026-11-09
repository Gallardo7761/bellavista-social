import PostCard from "@/components/posts/PostCard.jsx";
import Loading from "@/components/ui/Loading.jsx";

export default function PostFeed({ posts, loading, empty }) {
  if (loading) return <Loading />;
  return (
    <div className="feed">
      {posts.map(p => <PostCard key={p.id} post={p} />)}
      {posts.length === 0 && empty}
    </div>
  );
}
