# Bugs corrigidos

Registro curto do que já quebrava e como ficou. O detalhe técnico de uma falha nova fica no log da API, não na tela.

## 2026-12-05 — Modelo da IA aposentado e erro cru na ficha

Buscar um verbo ainda não salvo (por exemplo, `jogar`) mostrava o JSON inteiro da Gemini na folha. O modelo padrão `gemini-2.5-flash` não está mais disponível para contas novas.

- O padrão passou a ser `gemini-3.5-flash-lite`. Se o ambiente ainda apontar para `gemini-2.5-flash` ou `gemini-2.0-flash`, a API troca sozinha na subida.
- A ficha recebe só uma frase curta. O motivo técnico (código da Gemini, nome do modelo, stack) vai para o log do servidor, com o código `AI_UPSTREAM`.
- O navegador ainda pode imprimir a linha de status HTTP no console. Isso é o próprio Chrome ao ver uma resposta 502. O corpo dessa resposta não traz mais o erro da Gemini.
