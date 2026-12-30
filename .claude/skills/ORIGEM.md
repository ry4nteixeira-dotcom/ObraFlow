# Skills de terceiros

Copiadas sem alteração em 29/12/2026, com o LICENSE (MIT) em cada pasta. Antes da cópia foram
lidos o LICENSE e os `SKILL.md`; não há script nem comando de rede. Não se atualizam sozinhas:
para atualizar, leia a diferença e troque o commit desta tabela.

| Pasta | Origem | Commit |
|---|---|---|
| `emil-design-eng`, `animation-vocabulary`, `apple-design`, `ask-emil`, `break-ui`, `choreograph`, `fix-layout-shift`, `gestures`, `improve-animations`, `learn-taste`, `mobile-native`, `pick-ui-library`, `prototype`, `ui-research` | https://github.com/emilkowalski/skills | `3ee2f065beba5b627beba0217d79d17b9c2a8423` |
| `interface-review` e `better-*` (8) | https://github.com/jakubkrehel/skills | `46f3c57bdbdf8667df2722cd2ae8a2ea6fde9df6` |
| `web-design-engineer` | https://github.com/ConardLi/garden-skills | `bd5d426380cf7cded41104f271a819be55c6068b` |
| `landing-page-design`, `figma-designer` | https://github.com/elayadesign/ai-design-skills | `456d9e0d3e2d84c748bb143c6ca3d90c45e16213` |
| `build-awwwards-quality-sites` | https://github.com/MengTo/Skills | `e822e1e038c94172ed35ecf986c81249795bb7a8` |
| `ui-ux-pro-max` | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | `c5bf3c9af7498dd38ffc0cf74b3c244208d42ea6` |
| `unslop` | https://github.com/heydamir/unslop | `86c7e48a902b3ebab404a79489efdf16ae068773` |

A `interface-review` só roda quando **você** a chama (`/interface-review`) e depende da
`better-interface` e das outras `better-*`.

Do Emil Kowalski ficaram de fora as de React Native (`animate-expo`), Swift (`write-swift`) e da
biblioteca Sonner (`ask-sonner`), que o projeto não usa.

Algumas impõem regras que brigam com as do projeto; onde cada uma vale está no `CLAUDE.md`.

Duas trazem scripts, lidos antes da cópia: a `ui-ux-pro-max` (Python, consulta a tabelas locais;
os testes dela ficaram de fora) e a `unslop` (Node, que usa o Playwright e o ffmpeg do computador
para fotografar e filmar telas). Nenhum envia dados para fora. A `unslop` é de Damir Sokolovsky,
sob CC BY 4.0: o crédito precisa continuar em qualquer cópia ou adaptação.

## Instaladas em 30/12/2026

Pedidas por você. Sem alteração, salvo a `design-taste-frontend`, da qual saiu o gancho `Stop`
(rodava um script sozinho ao fim de cada resposta). Os scripts não foram lidos um a um: houve
busca por chamadas de rede e leitura por amostra. Leia antes de rodar.

| Pastas | Origem | Commit |
|---|---|---|
| `design-taste-frontend` | https://github.com/Leonxlnx/taste-skill | `033b4aa63209158a6a8dd90c8a20bc2e782efbca` |
| `impeccable` | https://github.com/pbakaus/impeccable | `98b3a9d307d5e2477bac5fba66b557c8728bf3ad` |
| `webapp-testing` | https://github.com/anthropics/skills | `719bc4d770751e89b8937629f83a2f87bcdef070` |
| `diagram-design` | https://github.com/cathrynlavery/diagram-design | `53c31583f133f4688563c1801725712152f3729f` |
| `archify` | https://github.com/tt-a1i/archify | `4e9bcf344738873b4ae4601aee8be5a47262ddfa` |
| `vercel-react-best-practices` | https://github.com/vercel-labs/agent-skills | `18e8440f8e9eebe072fe1617bf19af957e942a97` |
| `grill-me`, `grilling`, `tdd`, `improve-codebase-architecture`, `codebase-design`, `domain-modeling` | https://github.com/mattpocock/skills | `558baad362af1352fb24c7998d758ba15ed8d581` |
| `find-skills` | https://github.com/vercel-labs/skills | `d39719a60cc463f507bec94c362b15b2bdd08a4e` |
| `agent-browser` | https://github.com/vercel-labs/agent-browser | `e461e8e92fc8b90d1952259f52b0351045ee6594` |
| `threejs-animation`, `threejs-audio`, `threejs-camera`, `threejs-core`, `threejs-geometry`, `threejs-lighting`, `threejs-loaders`, `threejs-materials`, `threejs-performance`, `threejs-physics`, `threejs-postprocessing`, `threejs-react`, `threejs-shaders`, `threejs-xr` | https://github.com/alton47/threejs-skills | `7b8e25638cff83a6be4926d8f05001022cc80ac3` |
| `gsap-core`, `gsap-frameworks`, `gsap-performance`, `gsap-plugins`, `gsap-react`, `gsap-scrolltrigger`, `gsap-timeline`, `gsap-utils` | https://github.com/greensock/gsap-skills | `aed9cfd3277740755f6bfc1155c7aa645403b760` |
| `animaxxing`, `animaxxing-webgl`, `gsap-astro`, `gsap-nextjs`, `gsap-nuxt`, `gsap-react-router`, `gsap-sveltekit`, `gsap-tanstack-router`, `gsap-vanilla`, `style-animaxxing` | https://github.com/johnpolacek/animaxxing-skills | `a2f86c9be17fd076a516ffb285a50e8a31b65758` |
| `prospectar-empresas-locais` | https://github.com/elisamarribeiro11-alt/prospectar-empresas-locais | `81784d1fa3e44c19b192ae14d1db20384964af59` |

`Superpowers`, `frontend-design` e `skill-creator` já vêm da conta e não foram duplicadas; `UI UX Pro Max`
já estava aqui. A `prospectar-empresas-locais` não tem licença no repositório: não redistribua.
A `impeccable` baixa um programa próprio na primeira vez que roda, e a `agent-browser` precisa do
programa `agent-browser` instalado à parte.

Fora do Git (ver `.gitignore`): `design-taste-frontend/assets/` (mais de 100 MB) e `prospectar-empresas-locais/`
(sem licença). Num clone novo, copie de novo das origens acima.
