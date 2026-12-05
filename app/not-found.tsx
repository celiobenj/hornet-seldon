import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <main className="not-found-main">
      <div className="card-flat" style={{ maxWidth: '480px', textAlign: 'center' }}>
        <h1 className="section-title" style={{ marginBottom: '12px' }}>
          Página não encontrada
        </h1>
        <p className="card-text" style={{ marginBottom: '20px' }}>
          O endereço solicitado não existe nesta apresentação estática da equipe Hornet.
        </p>
        <Link href="/" className="btn-primary">
          Voltar ao início
        </Link>
      </div>
    </main>
  );
}
