import { Link } from 'react-router';
import PageLayout from '../components/layout/PageLayout';

export default function NotFoundPage() {
  return (
    <PageLayout
      eyebrow="404"
      title="Halaman Tidak Ditemukan"
      description="Alamat halaman yang kamu buka tidak tersedia."
    >
      <Link to="/" className="primary-link">
        Kembali ke Beranda
      </Link>
    </PageLayout>
  );
}
