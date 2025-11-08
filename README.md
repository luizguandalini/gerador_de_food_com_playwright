# Restaurantes Matão - Automação com Playwright

Automação completa de busca no Google usando Playwright com técnicas anti-detecção, extração de dados estruturados e interface web moderna.

## 🚀 Instalação

```bash
npm install
npx playwright install chromium
```

## ▶️ Executar

```bash
npm test
# ou com navegador visível:
npm run test:headed
```

Após a execução, abra o arquivo `index.html` em um navegador para visualizar os dados coletados em uma interface moderna.

## 📸 Screenshots

Os screenshots de cada etapa são salvos automaticamente na pasta `screenshots/`:

**Etapas principais:**

- `01-google-homepage.png` - Página inicial do Google
- `02-apos-aceitar-cookies.png` - Após aceitar cookies
- `03-texto-digitado.png` - Texto "Restaurantes em Matão/SP" digitado
- `04-resultados-pesquisa.png` - Resultados da pesquisa
- `05-mais-lugares.png` - Após clicar em "Mais lugares"

**Restaurantes individuais:**

- `restaurante-1.png`, `restaurante-2.png`, etc. - Detalhes de cada restaurante
- `restaurante-1-imagem.png`, `restaurante-2-imagem.png`, etc. - Imagem do restaurante em tela cheia

## 🎯 O que o código faz

1. Acessa o Google e pesquisa por "Restaurantes em Matão/SP"
2. Clica em "Mais lugares" para expandir a lista
3. **Coleta até 10 restaurantes**
4. **Salva todos os dados em JSON** (`data/restaurantes.json`)

### Para cada restaurante:

1. **Extrai URL da imagem** (ANTES de clicar - evita problemas de navegação)
2. **Clica no restaurante** e abre o painel de detalhes
3. **Extrai todas as informações:**
   - ✅ Nome do restaurante
   - ✅ Endereço completo
   - ✅ Telefone
   - ✅ Status (Aberto/Fechado)
   - ✅ URL da imagem
4. **Tira screenshot do painel**
5. **Acessa a URL da imagem diretamente**
6. **Tira screenshot da imagem em tela cheia**
7. **Volta para a página anterior**
8. **Fecha o painel**
9. **Salva os dados no array**
10. **Exibe todos os dados no terminal:**

```
========== Restaurante 1 ==========
✅ Dados coletados:
   Nome: Jacob Restaurante
   Endereço: Av. Antonio Tanaka, 245 - Residencial Vila de Capri, Matão - SP, 15993-123
   Telefone: (16) 3382-9652
   Status: Aberto ⋅ Fecha às 23:00
   Imagem URL: https://lh3.googleusercontent.com/p/AF1QipO...
========================================
```

### Validação de dados:

- Se qualquer informação não for encontrada, exibe: `"Não localizado"`
- Todas as extrações têm tratamento de erro (try/catch)
- No site, dados ausentes aparecem como: `"Não informado pelo restaurante"`

**Configurações:**

- Limite: 10 restaurantes (editável em `MAX_RESTAURANTES`)
- Timeout do teste: 10 minutos
- Sistema anti-duplicação usando `data-cid`
- Extração completa de dados com validação
- Exportação automática para JSON

## 📊 Dados Exportados

Após a execução, um arquivo JSON é gerado em `data/restaurantes.json` com a seguinte estrutura:

```json
[
  {
    "nome": "Nome do Restaurante",
    "endereco": "Endereço completo",
    "telefone": "(16) 1234-5678",
    "status": "Aberto ⋅ Fecha às 23:00",
    "imagemUrl": "https://..."
  }
]
```

## 🌐 Interface Web

O projeto inclui um site de restaurantes que exibe os dados coletados:

**Arquivos:**

- `index.html` - Estrutura da página
- `styles.css` - Estilos modernos e responsivos
- `app.js` - Lógica de carregamento e exibição dos dados

**Recursos:**

- Cards de restaurantes com imagens
- Busca (nome ou endereço)
- Filtros por status (Todos/Abertos/Fechados)
- Totalmente responsivo (mobile, tablet, desktop)
- Tratamento de dados ausentes

## 🔧 Como funciona

O código usa técnicas para contornar a detecção de automação do Google:

1. **Remove sinais de automação**

   - Remove `navigator.webdriver` (propriedade que indica bot)
   - Limpa outras propriedades que delatam automação

2. **Comportamento humanizado**

   - Digita letra por letra com delay de 100ms
   - Delays entre ações (simula usuário real pensando)
   - Espera 2 segundos após carregar páginas

3. **Argumentos anti-detecção no Chrome**

   - `--disable-blink-features=AutomationControlled`
   - `--disable-web-security`
   - Outros flags que mascaram a automação

4. **User Agent e localização reais**

   - User Agent do Chrome 120 real
   - Locale pt-BR e timezone America/Sao_Paulo
   - Viewport padrão 1280x720

5. **Modo não-headless**
   - Navegador visível ajuda a evitar detecção
   - Sistemas anti-bot priorizam bloquear headless

---

## 💡 Desmistificando a "Mágica" da IA

Vivemos na era da Inteligência Artificial, onde diversas aplicações parecem verdadeiras mágicas: sistemas que navegam em sites, fazem compras, preenchem formulários, tudo apenas com prompts de texto. No entanto, **não existe mágica**.

Por trás dessas "mágicas", existem softwares poderosos e bem construídos que executam as tarefas de forma automatizada. O **Playwright** é um desses softwares. Ele é a ferramenta que permite que navegadores sejam controlados programaticamente, acessando sites, clicando em elementos, extraindo informações e simulando comportamento humano.

Quando você vê uma IA "navegando" em um site ou fazendo uma pesquisa, ela não está pensando ou enxergando como um humano. Ela está, na verdade, orquestrando ferramentas como o Playwright, Selenium ou outras bibliotecas de automação para realizar essas tarefas.

**Este projeto demonstra exatamente isso**: o poder bruto da automação web, sem camadas de abstração. É o Playwright fazendo o trabalho pesado, mostrando que a "mágica" é, na verdade, engenharia de software bem aplicada.

## 🚀 Aplicações Práticas e Possibilidades

Este projeto vai além de um simples exemplo técnico. Com as informações coletadas por esta automação, seria possível criar aplicações reais e valiosas:

### Sistema Estilo iFood para Cidades Menores

Muitos restaurantes de cidades pequenas e médias **não estão presentes em plataformas como iFood ou Uber Eats**, mas possuem perfil no Google. Com esta automação, você poderia:

- **Criar uma plataforma local** que lista todos os restaurantes da cidade
- **Alimentar um banco de dados** com informações sempre atualizadas
- **Oferecer filtros avançados**: tipo de comida (salgados, doces, açaí), faixa de preço, horário de funcionamento
- **Implementar busca por geolocalização**: usuário autoriza localização e o sistema retorna restaurantes próximos

### Arquitetura Escalável

A aplicação poderia funcionar assim:

1. **Frontend**: usuário acessa o site e define filtros (cidade, tipo de comida, distância)
2. **API Backend**: recebe os parâmetros e dispara uma automação Playwright
3. **Playwright em Background**: navega no Google, coleta dados em tempo real
4. **Cache Inteligente**: armazena resultados para evitar consultas repetidas
5. **Atualização Programada**: roda automações periodicamente para manter dados frescos

### Exemplos de Filtros Avançados

```javascript
// Exemplo de chamada de API
POST /api/restaurantes
{
  "cidade": "Matão/SP",
  "tipo": "açaí",
  "raio": 5, // km
  "status": "aberto",
  "localizacao": {
    "lat": -21.6034,
    "lng": -48.3656
  }
}
```

A API dispararia o Playwright com esses parâmetros, fazendo uma busca personalizada e retornando resultados relevantes.

## ⚠️ Limitações e Considerações Importantes

Por mais poderoso que seja, **não existe software perfeito ou imbatível**, especialmente quando falamos de automação web. É fundamental entender as limitações e riscos:

### 1. Fragilidade da Automação

Automações dependem da **estrutura HTML** do site que está sendo acessado. Se o Google mudar:

- Classes CSS dos elementos (`a.rllt__link[data-cid]`)
- Estrutura do DOM
- Seletores de botões
- Fluxo de navegação

**A automação pode quebrar completamente**. Um simples redesign pode invalidar meses de trabalho.

### 2. Bloqueios e Detecção

Mesmo com técnicas anti-detecção, o Google (e outros sites) podem:

- Implementar novos mecanismos de detecção de bots
- Bloquear IPs que fazem requisições repetitivas
- Adicionar CAPTCHAs mais sofisticados
- Exigir autenticação ou verificação humana

### 3. Impacto em Produção

Se você usar Playwright como **única fonte de dados** para alimentar um software em produção:

- **Dados desatualizados**: se a automação quebrar e você não perceber rapidamente, seu sistema ficará com informações antigas
- **Impacto na receita**: um sistema que depende 100% de dados automatizados pode perder funcionalidades críticas
- **Experiência do usuário**: usuários podem receber informações incorretas ou incompletas
- **Manutenção constante**: será necessário monitorar e atualizar a automação frequentemente

### 4. Decisões Arquiteturais

**Adotar Playwright como fonte primária de dados é uma decisão que precisa ser muito bem pensada**. Algumas alternativas mais robustas:

- **APIs Oficiais**: sempre prefira APIs fornecidas pelos próprios serviços (Google Places API, por exemplo)
- **Web Scraping como Fallback**: use automação apenas quando APIs não estiverem disponíveis
- **Múltiplas Fontes**: combine dados de várias fontes para ter redundância
- **Validação e Monitoramento**: implemente sistemas que detectem quando a automação quebra

### 5. Aspectos Éticos e Legais

- Respeite os **Termos de Serviço** dos sites que você está acessando
- Evite fazer requisições excessivas que possam sobrecarregar servidores
- Considere se o site oferece uma API oficial antes de criar scrapers

## 🎯 Sobre Este Projeto

Este projeto foi criado com o objetivo de **demonstrar o poder do Playwright** e servir como **material de portfólio** para quem trabalha com automação web.

### O que este projeto demonstra:

✅ **Automação anti-detecção** avançada (bypass de proteções do Google)
✅ **Extração de dados estruturados** de sites dinâmicos
✅ **Manipulação de elementos** complexos (painéis laterais, navegação entre páginas)
✅ **Tratamento de erros** robusto e recuperação de falhas
✅ **Exportação de dados** para formatos utilizáveis (JSON)
✅ **Integração completa** com frontend (HTML/CSS/JS)

### O que faz um bom profissional:

Um desenvolvedor que entende não apenas **como** fazer automações, mas também:

- **Quando** é apropriado usar automação vs. APIs oficiais
- **Quais** são os riscos e trade-offs de cada abordagem
- **Como** projetar sistemas resilientes e manuteníveis
- **Por que** certas decisões arquiteturais têm impacto a longo prazo

**Conhecimento técnico é importante, mas entender o contexto de negócio, limitações e consequências das decisões técnicas é o que diferencia um profissional.**

## 📝 Licença

Este projeto é disponibilizado para fins educacionais e de demonstração. Use com responsabilidade e respeite os termos de serviço dos sites acessados.
