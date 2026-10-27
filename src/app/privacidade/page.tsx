import { LegalPage } from "@/components/LegalPage";

export const metadata = { title: "Privacidade — MyDemos" };

export default function PrivacidadePage() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <LegalPage title="Privacidade">
      <p>Este texto explica, de forma simples, quais dados o MyDemos guarda e por quê.</p>

      <h2>O que guardamos</h2>
      <ul>
        <li>Seu email e, se você entrar com Google, o seu nome.</li>
        <li>Os arquivos de áudio que você envia e os nomes, projetos e links que você cria.</li>
      </ul>

      <h2>Para que usamos</h2>
      <p>
        Só para fazer o app funcionar: entrar na sua conta, guardar e tocar suas demos e abrir os links que você
        compartilha. Não vendemos seus dados nem usamos seus áudios para outra finalidade.
      </p>

      <h2>Onde ficam</h2>
      <p>
        Conta e informações das faixas ficam no Supabase. Os arquivos de áudio ficam no Cloudflare R2. O site roda
        na Vercel.
      </p>

      <h2>Links compartilhados</h2>
      <p>
        Qualquer pessoa com um link que você gerou pode ouvir aquela demo (e baixar, se você permitir). Você pode
        desativar o link quando quiser. As páginas de link não aparecem em buscadores.
      </p>

      <h2>Excluir seus dados</h2>
      <p>
        Em Conta → “Excluir minha conta”, tudo é apagado para sempre: arquivos, projetos e links. Isso atende aos
        seus direitos pela LGPD.
      </p>

      {contact && (
        <>
          <h2>Contato</h2>
          <p>
            Dúvidas: <a href={`mailto:${contact}`} className="font-medium underline underline-offset-4">{contact}</a>
          </p>
        </>
      )}
    </LegalPage>
  );
}
