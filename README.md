# Dr. Carlos Cezar Sousa de Lira — Neurocirurgião

Site institucional oficial do **Dr. Carlos Cezar Sousa de Lira** (CRM-CE 15597 | RQE 15534), médico neurocirurgião em Fortaleza, Ceará.

- **Domínio:** [drcarloslira.com.br](https://drcarloslira.com.br/)
- **Especialidades:** Neurocirurgia Vascular e Microcirurgia, Patologias Cerebrais, Cirurgia da Coluna Vertebral e Tratamento da Dor.

## Arquitetura do Projeto

- `index.html` — Página principal institucional em fluxo vertical com cabeçalho fixo (*sticky header*), áreas de atuação, trajetória profissional e acadêmica, produção científica, convênios atendidos e localização.
- `paginas/neurocirurgia-vascular/index.html` — Página dedicada à Neurocirurgia Vascular e Microcirurgia.
- `paginas/patologias-cerebrais/index.html` — Página dedicada às Patologias Cerebrais e Cranianas.
- `paginas/coluna/index.html` — Página dedicada à Cirurgia e Patologias da Coluna Vertebral.
- `paginas/tratamento-dor/index.html` — Página dedicada ao Tratamento Especializado da Dor.
- `paginas/dorlombar/index.html` — Artigo e guia educativo sobre Dor Lombar (Lombalgia) e Tratamentos Minimamente Invasivos.
- `assets/css/` — Sistema de design *Light & Editorial Clínico*, com navegação por teclado, foco visível e suporte a movimento reduzido. A conformidade integral com WCAG depende de auditoria específica.
- `assets/js/script.js` — Menu responsivo, destaque de seção ativa e medição de cliques no WhatsApp após autorização.
- `assets/js/consent.js` — Preferência de publicidade por até 180 dias. Google Ads e GTM não são carregados antes da aceitação. O visitante pode rever a escolha pelo rodapé; o site funciona com a recusa.
- `paginas/privacidade/index.html` — Política de privacidade e controle de cookies.
- `sitemap.xml` e `robots.txt` — URLs canônicas para descoberta pelos mecanismos de busca.

## Desenvolvimento local

Execute `python3 -m http.server 8765 --bind 127.0.0.1` na raiz e abra `http://127.0.0.1:8765/`.

Para verificar os fluxos de consentimento e medição, execute `node --test tests/privacy.test.cjs`.

## Imagens e medição

O PNG original do retrato (7,5 MB) fica fora do site, em `../ccsite-originais/`, para não ser publicado. As páginas usam WebP de 400/800 px e avatar de 120 px; o JPEG reduzido é usado nos dados estruturados. O cartão `og-card.jpg` (1200×630) é a imagem de compartilhamento em redes sociais e WhatsApp. Os logotipos dos convênios são servidos em WebP; os PNGs originais foram mantidos como fonte.

O evento `whatsapp_click` e a ação existente do Google Ads (`AW-16897215230/1qqXCK3QrqMaEP6VnPk-`) representam **clique para iniciar contato**, nunca consulta confirmada. Não há integração com a agenda para confirmar agendamentos, nem valor monetário fixo atribuído ao clique. A função duplicada de conversão foi removida dos HTMLs.

O container externo `GTM-K3RBHMK6` só carrega após aceitação. Sua configuração deve respeitar os estados de consentimento e ser verificada no Tag Assistant para evitar que uma tag dentro do container duplique a ação de clique já enviada pelo site. O código mantém `analytics_storage` e `ad_personalization` negados.

O mapa carrega automaticamente próximo à seção de localização, usando `loading="lazy"`. Google Fonts continua sendo um serviço externo, descrito na política de privacidade.

Os horários da recepção não foram presumidos: a página orienta confirmar a disponibilidade pelos canais existentes. A data dos artigos indica atualização editorial, sem afirmar uma revisão médica independente.
