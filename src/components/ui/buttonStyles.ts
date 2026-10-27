// Fica fora do Modal (que é "use client") para que componentes de servidor também leiam as classes.
// Um só formato de botão: retângulo de cantos 12px que afunda ao apertar, como tecla de aparelho.
const shape = "btn-press inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-medium";
const key = `${shape} min-h-11 px-5 text-sm md:min-h-10`;

export const buttonStyles = {
  // O único botão de destaque por tela: cor de massa com texto grafite.
  primary: `${key} bg-putty text-ground hover:bg-putty-light disabled:opacity-50`,
  // A mesma tecla, maior, para a chamada principal das páginas abertas (início e link compartilhado).
  cta: `${shape} min-h-12 px-7 text-base bg-putty text-ground hover:bg-putty-light`,
  secondary: `${key} bg-raised text-text hover:bg-raised-hover disabled:opacity-50`,
  danger: `${key} bg-raised text-negative hover:bg-raised-hover disabled:opacity-50`,
  text: "inline-flex min-h-11 items-center px-2 text-sm font-medium text-text hover:underline underline-offset-4 md:min-h-9",
  menuItem: "flex min-h-11 w-full items-center rounded-[var(--radius-control)] px-3 text-left text-sm hover:bg-raised",
  input:
    "min-h-11 w-full rounded-[var(--radius-control)] border-2 border-control bg-ground px-4 text-sm text-text outline-none placeholder:text-faint focus:border-text md:min-h-10",
  label: "flex flex-col gap-2 text-sm font-medium text-text",
};
