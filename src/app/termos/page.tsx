import { LegalPage } from "@/components/LegalPage";

export const metadata = { title: "Termos de uso — MyDemos" };

export default function TermosPage() {
  return (
    <LegalPage title="Termos de uso">
      <p>Ao usar o MyDemos, você concorda com estes termos.</p>

      <h2>Seu conteúdo</h2>
      <p>
        Você é responsável pelos áudios que envia e precisa ter o direito de guardá-los e compartilhá-los. As demos
        continuam sendo suas.
      </p>

      <h2>Espaço</h2>
      <p>Cada conta tem um limite de espaço. Quando ele acaba, é preciso apagar demos para enviar novas.</p>

      <h2>Uso indevido</h2>
      <p>
        Contas usadas para guardar conteúdo ilegal, que não seja áudio ou que viole direitos de outras pessoas podem
        ser suspensas.
      </p>

      <h2>Serviço</h2>
      <p>
        O MyDemos é oferecido como está. Mantenha cópias dos seus arquivos importantes; não nos responsabilizamos por
        perdas.
      </p>
    </LegalPage>
  );
}
