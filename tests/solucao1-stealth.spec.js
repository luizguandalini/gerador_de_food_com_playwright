const { test, expect, chromium } = require("@playwright/test");
const fs = require('fs');
const path = require('path');

test("Solução 1: Stealth mode com delays humanizados", async () => {
  test.setTimeout(600000); // 10 minutos de timeout

  // Array para armazenar dados dos restaurantes
  const restaurantesData = [];
  // Inicia browser com argumentos anti-detecção
  const browser = await chromium.launch({
    headless: false,
    args: [
      "--disable-blink-features=AutomationControlled",
      "--disable-dev-shm-usage",
      "--no-sandbox",
      "--disable-web-security",
      "--disable-features=IsolateOrigins,site-per-process",
    ],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
  });

  // Remove propriedades que indicam automação
  await context.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", {
      get: () => false,
    });

    // Remove chrome.runtime que indica automação
    delete navigator.__proto__.webdriver;
  });

  const page = await context.newPage();

  // Acessa o Google
  await page.goto("https://www.google.com", { waitUntil: "networkidle" });
  await page.waitForTimeout(2000); // Delay humanizado
  await page.screenshot({
    path: "screenshots/01-google-homepage.png",
    fullPage: true,
  });

  // Aceita cookies se aparecer
  try {
    const cookieButton = page.locator(
      'button:has-text("Aceitar tudo"), button:has-text("Accept all")'
    );
    if (await cookieButton.isVisible({ timeout: 3000 })) {
      await cookieButton.click();
      await page.waitForTimeout(1000);
      await page.screenshot({
        path: "screenshots/02-apos-aceitar-cookies.png",
        fullPage: true,
      });
    }
  } catch (e) {
    console.log("Botão de cookies não encontrado");
  }

  // Localiza o campo de busca - tenta diferentes seletores
  const searchBox = page.locator('textarea[name="q"], input[name="q"]').first();
  await searchBox.click();
  await page.waitForTimeout(500);

  // Digita como humano (letra por letra com delay)
  await searchBox.type("Restaurantes em Matão/SP", { delay: 100 });
  await page.waitForTimeout(1000);
  await page.screenshot({
    path: "screenshots/03-texto-digitado.png",
    fullPage: true,
  });

  // Pressiona Enter
  await searchBox.press("Enter");
  await page.waitForTimeout(3000);

  await page.screenshot({
    path: "screenshots/04-resultados-pesquisa.png",
    fullPage: true,
  });

  // Clica no botão "Mais lugares"
  try {
    const maisLugaresButton = page.locator(
      'a:has-text("Mais lugares"), a:has-text("More places")'
    );
    if (await maisLugaresButton.isVisible({ timeout: 3000 })) {
      await page.waitForTimeout(1000);
      await maisLugaresButton.click();
      await page.waitForTimeout(3000);
      await page.screenshot({
        path: "screenshots/05-mais-lugares.png",
        fullPage: true,
      });
    }
  } catch (e) {
    console.log("Botão 'Mais lugares' não encontrado");
  }

  // Clica em todos os restaurantes da primeira página
  console.log("Iniciando clique em todos os restaurantes...");

  const MAX_RESTAURANTES = 10; // Limite para evitar timeout
  const processados = new Set(); // Rastreia restaurantes já processados
  let contador = 0;

  while (contador < MAX_RESTAURANTES) {
    try {
      // Re-busca os restaurantes a cada iteração (evita stale elements)
      const restaurantes = await page.locator("a.rllt__link[data-cid]").all();

      if (restaurantes.length === 0) {
        console.log("Nenhum restaurante encontrado");
        break;
      }

      // Encontra o próximo restaurante não processado
      let restauranteEncontrado = null;

      for (const restaurante of restaurantes) {
        const cid = await restaurante.getAttribute("data-cid");

        if (!processados.has(cid)) {
          restauranteEncontrado = restaurante;
          processados.add(cid);
          contador++;
          break;
        }
      }

      if (!restauranteEncontrado) {
        console.log("Todos os restaurantes visíveis já foram processados");
        break;
      }

      console.log(`\n========== Restaurante ${contador} ==========`);

      // Salva o data-cid para encontrar a imagem depois
      const cidAtual = await restauranteEncontrado.getAttribute("data-cid");

      // PRIMEIRO: Pega a URL da imagem ANTES de clicar (evita problemas após navegação)
      let imagemSrc = null;
      try {
        const imagemElement = page
          .locator(`a.uQ4NLd[data-cid="${cidAtual}"] img`)
          .first();

        if (await imagemElement.isVisible({ timeout: 2000 })) {
          imagemSrc = await imagemElement.getAttribute('src');
        }
      } catch (e) {
        // Ignora erro
      }

      // Delay humanizado antes de clicar
      await page.waitForTimeout(800 + Math.random() * 400);

      // Clica no restaurante
      await restauranteEncontrado.click();

      // Aguarda o painel lateral abrir
      await page.waitForTimeout(2500);

      // EXTRAI INFORMAÇÕES DO RESTAURANTE
      const info = {
        nome: "Não localizado",
        endereco: "Não localizado",
        telefone: "Não localizado",
        status: "Não localizado",
        imagemUrl: imagemSrc || "Não localizado"
      };

      // Extrai nome
      try {
        const nomeElement = page.locator('h2.qrShPb span').first();
        if (await nomeElement.isVisible({ timeout: 1000 })) {
          info.nome = await nomeElement.textContent();
        }
      } catch (e) {
        // Ignora
      }

      // Extrai endereço
      try {
        const enderecoElement = page.locator('span.LrzXr').first();
        if (await enderecoElement.isVisible({ timeout: 1000 })) {
          const enderecoText = await enderecoElement.textContent();
          info.endereco = enderecoText.trim();
        }
      } catch (e) {
        // Ignora
      }

      // Extrai telefone
      try {
        const telefoneElement = page.locator('span[aria-label*="Ligar para"]').first();
        if (await telefoneElement.isVisible({ timeout: 1000 })) {
          info.telefone = await telefoneElement.textContent();
        }
      } catch (e) {
        // Ignora
      }

      // Extrai status (Aberto/Fechado)
      try {
        // Busca especificamente no contexto de horário de funcionamento
        const horarioContainer = page.locator('div[data-attrid="kc:/location/location:hours"]').first();

        if (await horarioContainer.isVisible({ timeout: 1000 })) {
          // Pega todo o texto do container de horário
          const horarioTexto = await horarioContainer.textContent();

          // Verifica se contém "Aberto" no texto
          if (horarioTexto && horarioTexto.includes("Aberto")) {
            // Extrai a parte que contém "Aberto ⋅ Fecha às..."
            const match = horarioTexto.match(/Aberto[^A-Z]*/);
            if (match) {
              info.status = match[0].trim();
            } else {
              info.status = "Aberto";
            }
          } else if (horarioTexto && horarioTexto.includes("Fechado")) {
            info.status = "Fechado";
          }
        }
      } catch (e) {
        // Ignora
      }

      // Tira screenshot do restaurante
      await page.screenshot({
        path: `screenshots/restaurante-${contador}.png`,
        fullPage: true,
      });

      // Adiciona os dados ao array
      restaurantesData.push(info);

      // Acessa a URL da imagem (se tiver)
      if (imagemSrc && imagemSrc !== "Não localizado") {
        try {
          console.log(`📸 Acessando imagem...`);
          await page.waitForTimeout(500);

          // Navega para a URL da imagem
          await page.goto(imagemSrc, { waitUntil: 'networkidle' });
          await page.waitForTimeout(2000);

          // Tira screenshot da imagem
          await page.screenshot({
            path: `screenshots/restaurante-${contador}-imagem.png`,
            fullPage: true,
          });

          // Volta para a página anterior
          await page.goBack({ waitUntil: 'networkidle' });
          await page.waitForTimeout(1500);
        } catch (imgError) {
          console.log(`⚠️  Erro ao acessar imagem: ${imgError.message}`);
          try {
            await page.goBack({ waitUntil: 'networkidle' });
          } catch (e) {
            // Ignora
          }
        }
      }

      // Fecha o painel lateral (botão X)
      const closeButton = page
        .locator('button[aria-label*="Fechar"], button[aria-label*="Close"]')
        .first();
      if (await closeButton.isVisible({ timeout: 2000 })) {
        await closeButton.click();
        await page.waitForTimeout(1000);
      } else {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(1000);
      }

      // EXIBE INFORMAÇÕES NO TERMINAL
      console.log(`✅ RESTAURANTE ABERTO - Dados coletados:`);
      console.log(`   Nome: ${info.nome}`);
      console.log(`   Endereço: ${info.endereco}`);
      console.log(`   Telefone: ${info.telefone}`);
      console.log(`   Status: ${info.status}`);
      console.log(`   Imagem URL: ${info.imagemUrl.length > 80 ? info.imagemUrl.substring(0, 80) + '...' : info.imagemUrl}`);
      console.log(`========================================\n`);
    } catch (error) {
      console.log(`Erro ao processar restaurante ${contador}:`, error.message);
      // Tenta fechar qualquer painel aberto
      try {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(500);
      } catch (e) {
        // Ignora erro ao pressionar ESC
      }
      // Continua para o próximo
    }
  }

  console.log(`Total processado: ${contador} restaurantes`);

  // Salva os dados em JSON
  const dataDir = path.join(__dirname, '..', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const jsonPath = path.join(dataDir, 'restaurantes.json');
  fs.writeFileSync(jsonPath, JSON.stringify(restaurantesData, null, 2), 'utf-8');
  console.log(`\n✅ Dados salvos em: ${jsonPath}`);
  console.log(`📊 Total de restaurantes salvos: ${restaurantesData.length}`);

  await browser.close();
});
