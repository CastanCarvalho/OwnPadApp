# OwnPad

Transforme um celular Android num deck de controle para o PC com Windows.

**Site:** https://castancarvalho.github.io/OwnPadApp/

- [Baixar a versão mais recente](https://github.com/CastanCarvalho/OwnPadApp/releases/latest)
- [Política de privacidade](https://castancarvalho.github.io/OwnPadApp/privacidade.html)
- [Termos de uso](https://castancarvalho.github.io/OwnPadApp/termos.html)
- [Suporte](https://castancarvalho.github.io/OwnPadApp/suporte.html)
- English: [site](https://castancarvalho.github.io/OwnPadApp/en/) · [privacy](https://castancarvalho.github.io/OwnPadApp/en/privacy.html) · [terms](https://castancarvalho.github.io/OwnPadApp/en/terms.html) · [support](https://castancarvalho.github.io/OwnPadApp/en/support.html)

## Este repositório
É o site público do OwnPad (GitHub Pages, ramo `main`, pasta raiz) e onde ficam os instaladores, nas
[versões](https://github.com/CastanCarvalho/OwnPadApp/releases). O código do app fica em outro repositório.

| Arquivo | O que é |
|---|---|
| `index.html` | Página inicial: o que é, como funciona, recursos, downloads, perguntas |
| `privacidade.html` | Política de privacidade (URL para a Google Play e a Microsoft Store) |
| `termos.html` | Termos de uso |
| `suporte.html` | Suporte e problemas comuns (URL de suporte das lojas) |
| `en/` | As mesmas páginas em inglês (`index`, `privacy`, `terms`, `support`) |
| `assets/site.js` | Ícones, seletor de idioma (bandeirinhas; lembra a escolha) e dados da última versão |
| `assets/icones.js` | Gerado por `node tools/gerar-icones.mjs`: só os ícones usados, tirados da biblioteca do app (`../OwnPad`) |
| `publicar-versao.ps1` | Sobe o instalador do PC e o APK mais recentes como nova versão |

Os botões de download apontam para `releases/latest/download/OwnPad-Setup-x64.exe` e
`releases/latest/download/OwnPad.apk`; por isso cada versão precisa ter esses dois nomes (o script já faz isso).

## Ícones
Nas páginas, `<span class="ic" data-ic="discord"></span>` usa um ícone da biblioteca do app, com o mesmo movimento ao toque (`data-cor` troca a cor). Fora da biblioteca: `data-ic="x:<nome do Tabler>"`. Depois de mudar ícones, rode `node tools/gerar-icones.mjs`.

## Idiomas
Português na raiz, inglês em `en/`. Cada página tem a sua par no seletor de bandeirinhas e nos `hreflang`; ao mudar o texto de uma, mude a outra. A página inicial em português manda para `en/` quem tem o navegador em outro idioma, até a pessoa escolher nas bandeirinhas.
