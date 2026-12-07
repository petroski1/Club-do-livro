# Clube do Livro

Site para o clube escolher o próximo livro:

1. **Indicações**: cada pessoa indica até 3 livros. Indicações repetidas (mesmo com acento, artigo ou erro de digitação diferente) se juntam numa só.
2. **1ª votação**: cada pessoa vota em até 3 livros. A contagem só aparece quando a votação fecha.
3. **Votação final**: os 3 mais votados (empates no 3º lugar entram todos) disputam; um voto por pessoa.
4. **Livro da vez**: o vencedor vai para a lista "Já lemos".

A aba **Organização** define o nome do clube, os prazos de cada fase, encerra fases antes da hora, tira livros da lista, sorteia empates e começa um novo ciclo.

## Onde roda

O `index.html` usa o banco de dados e o login dos artefatos do Claude (`claude.use("db")` e `claude.use("user")`), então indicar e votar só funciona aberto no claude.ai:
https://claude.ai/artifact/2Mmt3tXnHnMHXjdebBs9Ab

Aberto fora do Claude (GitHub Pages, por exemplo), a página carrega, mas fica só leitura e sem dados.
