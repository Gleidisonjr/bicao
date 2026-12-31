# Bicão

Jogo de festa em que um de vocês não foi convidado. Todos recebem a palavra secreta, menos o bicão, que precisa disfarçar até a votação.

**[Jogar no navegador](https://gleidisonjr.github.io/bicao/)** (computador, iPhone ou Android) · **[Baixar o APK para Android](https://github.com/Gleidisonjr/bicao/releases/latest)**

![Sala online, pista, desenho e resultado](docs/telas.png)

## O que tem

- **Três modos:** Palavra, Pergunta (o bicão responde outra, sem saber) e Desenho (um traço por vez no mesmo papel).
- **Local**, passando um celular de mão em mão, e **online**, com sala por código ou link. No computador, cada aba conta como uma pessoa. De 3 a 12 pessoas.
- 12 categorias, com 312 palavras com dica e 120 pares de perguntas, em português e inglês. Dá para criar a sua própria lista.
- Sem anúncios, sem compras e sem cadastro.

## Como foi feito

React Native, Expo e TypeScript. O mesmo código gera o APK e o site.

| Pasta | Conteúdo |
| --- | --- |
| `src/game` | Regras, em funções puras. Os modos local e online usam o mesmo motor. |
| `src/online` | Cliente MQTT próprio, cifra e salas. |
| `src/data` | Palavras e perguntas. |
| `src/ui`, `src/app` | Componentes e telas. |
| `tests` | Regras, conteúdo e uma partida online completa. |

### Salas online

O aparelho de quem cria a sala conduz a partida. As mensagens passam por servidores MQTT públicos e gratuitos, então não há conta nem servidor próprio. O endereço da sala e a chave que cifra as mensagens saem do código de 5 letras, e o papel de cada um vai cifrado só para ele.

Limites que vêm dessa escolha: quem tem o código entra na sala, um código curto não resiste a um ataque dedicado, e servidores públicos podem sair do ar. O app tenta dois. Para uso sério, troque os endereços em `src/online/room.ts` por um servidor seu.

## Rodar

```bash
npm install
npm start          # abre no Expo
npm test           # regras, conteúdo e partida online
npm run build:web  # site em dist/
npx expo prebuild --platform android && cd android && ./gradlew assembleRelease
```

A cada envio para `main`, o GitHub Actions testa, joga uma partida nos servidores públicos, publica o site, compila o APK, abre e joga no emulador Android e só então atualiza a versão para baixar.

O APK é assinado com a chave de desenvolvimento do Expo: serve para instalar direto, não para a Play Store.

## Licença

MIT. Código, textos e desenhos originais. Nomes de pessoas, filmes e jogos aparecem apenas como palavras para adivinhar.
