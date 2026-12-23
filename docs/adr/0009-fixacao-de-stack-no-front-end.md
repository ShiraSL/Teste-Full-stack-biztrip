# ADR-09 — Fixação de stack no Front-end

- **Status:** Aceito
- **Origem:** `.specs/01-sdd-biztrip.md`, seção 2

## Decisão

**Fixação de stack no Front-end:** **React 18.x** + **TypeScript 5.x** + **Vite** + **`@stitches/react`** + **Radix UI** + **`@tanstack/react-query` v4** + **`react-hook-form`** + **`yup`**.

## Justificativa / Impacto

`@stitches/react` está em manutenção para React 18 (pode ter peer-dependency friction no React 19), e o link do Notion referencia explicitamente a documentação do React Query **v4**.
