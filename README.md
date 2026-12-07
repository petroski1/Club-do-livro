# Clube do Livro

Site para o clube escolher o próximo livro, com conta por e-mail e banco no Supabase.

## Como funciona
1. **Conta:** cada pessoa cria a conta com nome, e-mail e senha.
2. **Clube:** alguém cria o clube e recebe um código de 6 letras. Os outros entram pelo código ou pelo link de convite (`?c=CODIGO`), que também pode ir por WhatsApp. Cada pessoa pode participar de vários clubes.
3. **Indicações (24h):** cada pessoa indica até 3 livros. A busca preenche título, autor e capa (Google Books / Open Library). Livros repetidos se juntam numa indicação só.
4. **1ª votação (12h):** cada pessoa escolhe até 3 livros. Os votos são secretos até a rodada fechar.
5. **Final (24h):** os 3 mais votados disputam (empate no 3º lugar: todos entram). Um voto por pessoa.
6. **Livro da vez:** quem organiza confirma o vencedor (dá para sortear em caso de empate), e ele vai para "Já lemos".

As fases mudam sozinhas pelo relógio. Quem organiza pode mudar a duração de cada fase, encerrar uma fase antes da hora, marcar o encontro, tirar livros, trocar o código, gerenciar membros e começar um novo ciclo.

## Arquivos
- `index.html`, `styles.css`, `app.js`: o site estático (sem build).
- `supabase/schema.sql`: tabelas, regras de acesso (RLS) e funções do banco.

## Deploy
- **Vercel:** importar este repositório, framework "Other", sem comando de build.
- **Supabase** (projeto `club-do-livro`): em Authentication → URL Configuration, coloque o endereço do Vercel em "Site URL" e em "Redirect URLs". Em Authentication → Sign In / Providers → Email, desligue "Confirm email" (ou configure um SMTP próprio, porque o envio padrão só manda poucos e-mails por hora).

A chave usada no `app.js` é a chave pública (anon) do Supabase: ela pode ficar no código porque todo acesso passa pelas regras de segurança do banco.
