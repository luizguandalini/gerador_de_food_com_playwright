// Estado da aplicação
let restaurantes = [];
let filtroAtivo = 'all';
let buscaAtiva = '';

// Carrega os dados quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    carregarRestaurantes();
    configurarEventos();
});

// Configura event listeners
function configurarEventos() {
    // Filtros
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filtroAtivo = btn.dataset.filter;
            renderizarRestaurantes();
        });
    });

    // Busca
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        buscaAtiva = e.target.value.toLowerCase();
        renderizarRestaurantes();
    });
}

// Carrega restaurantes do JSON
async function carregarRestaurantes() {
    const loadingEl = document.getElementById('loading');
    const errorEl = document.getElementById('error');
    const gridEl = document.getElementById('restaurantGrid');

    try {
        loadingEl.style.display = 'block';
        errorEl.style.display = 'none';
        gridEl.innerHTML = '';

        const response = await fetch('data/restaurantes.json');

        if (!response.ok) {
            throw new Error('Erro ao carregar dados');
        }

        restaurantes = await response.json();
        loadingEl.style.display = 'none';
        renderizarRestaurantes();

    } catch (error) {
        console.error('Erro ao carregar restaurantes:', error);
        loadingEl.style.display = 'none';
        errorEl.style.display = 'block';
    }
}

// Renderiza os restaurantes na tela
function renderizarRestaurantes() {
    const gridEl = document.getElementById('restaurantGrid');
    const countEl = document.getElementById('restaurantCount');

    // Filtra restaurantes
    let restaurantesFiltrados = restaurantes;

    // Filtro de status
    if (filtroAtivo !== 'all') {
        restaurantesFiltrados = restaurantesFiltrados.filter(r => {
            const status = r.status.toLowerCase();
            if (filtroAtivo === 'aberto') {
                return status.includes('aberto');
            } else if (filtroAtivo === 'fechado') {
                return status.includes('fechado');
            }
            return true;
        });
    }

    // Filtro de busca
    if (buscaAtiva) {
        restaurantesFiltrados = restaurantesFiltrados.filter(r => {
            return r.nome.toLowerCase().includes(buscaAtiva) ||
                   r.endereco.toLowerCase().includes(buscaAtiva);
        });
    }

    // Atualiza contador
    const total = restaurantesFiltrados.length;
    countEl.textContent = `${total} restaurante${total !== 1 ? 's' : ''} encontrado${total !== 1 ? 's' : ''}`;

    // Renderiza cards
    if (restaurantesFiltrados.length === 0) {
        gridEl.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #717171; padding: 40px;">Nenhum restaurante encontrado.</p>';
        return;
    }

    gridEl.innerHTML = restaurantesFiltrados.map(restaurante => criarCardRestaurante(restaurante)).join('');
}

// Cria o HTML de um card de restaurante
function criarCardRestaurante(restaurante) {
    const nome = formatarTexto(restaurante.nome);
    const endereco = formatarTexto(restaurante.endereco);
    const telefone = formatarTexto(restaurante.telefone);
    const status = restaurante.status || 'Não localizado';
    const imagemUrl = restaurante.imagemUrl;

    // Determina classe do status
    const statusClass = status.toLowerCase().includes('aberto') ? 'aberto' :
                        status.toLowerCase().includes('fechado') ? 'fechado' : '';

    // HTML da imagem
    const imagemHtml = imagemUrl && imagemUrl !== 'Não localizado'
        ? `<img src="${imagemUrl}" alt="${nome}" class="restaurant-image" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
           <div class="restaurant-image placeholder" style="display: none;">🍽️</div>`
        : `<div class="restaurant-image placeholder">🍽️</div>`;

    return `
        <div class="restaurant-card">
            ${imagemHtml}
            <div class="restaurant-content">
                <h2 class="restaurant-name">${nome}</h2>
                ${statusClass ? `<span class="restaurant-status ${statusClass}">${status}</span>` : ''}

                <div class="restaurant-info">
                    <div class="info-item">
                        <span class="info-icon">📍</span>
                        <span class="info-text ${endereco.includes('Não informado') ? 'not-provided' : ''}">${endereco}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-icon">📞</span>
                        <span class="info-text ${telefone.includes('Não informado') ? 'not-provided' : ''}">${telefone}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Formata texto para exibição
function formatarTexto(texto) {
    if (!texto || texto === 'Não localizado' || texto.trim() === '') {
        return 'Não informado pelo restaurante';
    }
    return texto.trim();
}
