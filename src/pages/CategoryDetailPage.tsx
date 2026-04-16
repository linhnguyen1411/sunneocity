import { Navigate, useParams } from 'react-router-dom';

/** Giữ URL cũ, chuyển sang trang dự án đầy đủ. */
export default function CategoryDetailPage() {
  const { slug = '' } = useParams();
  return <Navigate to={`/du-an/${encodeURIComponent(slug)}`} replace />;
}
