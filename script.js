document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 0. CONFIGURAÇÃO
    // ==========================================
    const API_URL = "https://script.google.com/macros/s/AKfycbytmiUbiAlM1JUwy5DOm2JhZKylAxc-KsMCH5kwFVxDskQQURgxp52a9ACucsc_hK-J/exec"; 

    // Variável global para guardar todas as notícias (para não precisar recarregar da API)
    let todasAsNoticias = [];

    // ==========================================
    // 1. CARREGAMENTO INICIAL
    // ==========================================
    const containerNoticias = document.getElementById('lista-noticias');

    const carregarNoticias = () => {
        if (!containerNoticias) return;

        // Feedback de carregamento
        containerNoticias.innerHTML = `
            <div style="text-align:center; padding:40px; color:#666; width:100%; grid-column: 1/-1;">
                <span class="material-symbols-outlined" style="animation: spin 1s infinite linear;">sync</span>
                <p>Buscando publicações...</p>
            </div>`;

        fetch(API_URL)
            .then(response => response.json())
            .then(data => {
                containerNoticias.innerHTML = ""; 

                if (!Array.isArray(data) || data.length === 0) {
                    containerNoticias.innerHTML = "<p style='text-align:center; padding:20px; grid-column: 1/-1;'>Nenhuma publicação encontrada.</p>";
                    return;
                }

                // Guarda os dados na memória e inverte a ordem (mais novas primeiro)
                todasAsNoticias = data.slice().reverse();

                // Exibe tudo inicialmente
                renderizarLista(todasAsNoticias);
            })
            .catch(erro => {
                console.error("Erro:", erro);
                containerNoticias.innerHTML = "<p style='text-align:center; color:red; grid-column: 1/-1;'>Erro ao carregar publicações.</p>";
            });
    };

    // ==========================================
    // 2. LÓGICA DE FILTROS (NOVO! 🚀)
    // ==========================================
    const botoesFiltro = document.querySelectorAll('.chip');

    botoesFiltro.forEach(botao => {
        botao.addEventListener('click', () => {
            // 1. Remove a classe 'active' de todos e coloca no clicado
            botoesFiltro.forEach(b => b.classList.remove('active'));
            botao.classList.add('active');

            // 2. Pega o texto do botão (ex: "Política" ou "Todos")
            const categoriaSelecionada = botao.innerText.trim();

            // 3. Filtra a lista
            if (categoriaSelecionada === "Todos") {
                renderizarLista(todasAsNoticias);
            } else {
                const noticiasFiltradas = todasAsNoticias.filter(noticia => 
                    noticia.tipo && noticia.tipo.toLowerCase() === categoriaSelecionada.toLowerCase()
                );
                renderizarLista(noticiasFiltradas);
            }
        });
    });

    // Função que desenha a lista na tela (Reutilizável)
    function renderizarLista(lista) {
        containerNoticias.innerHTML = ""; // Limpa a tela

        if (lista.length === 0) {
            containerNoticias.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #888;">
                    <span class="material-symbols-outlined" style="font-size: 48px; display: block; margin-bottom: 10px;">search_off</span>
                    <p>Nenhuma notícia encontrada nesta categoria.</p>
                </div>`;
            return;
        }

        lista.forEach(noticia => criarCard(noticia));
    }

    // ==========================================
    // 3. CRIAÇÃO DOS CARDS
    // ==========================================
    const criarCard = (dados) => {
        let tituloReal = dados.titulo;
        let imagemUrl = tratarLinkImagem(dados.imagem);

        // Tratamento da Data
        let dataFormatada = "";
        if (dados.data) {
            const dataObj = new Date(dados.data);
            if(!isNaN(dataObj)) {
                const dataCorrigida = new Date(dataObj.valueOf() + dataObj.getTimezoneOffset() * 60000);
                dataFormatada = dataCorrigida.toLocaleDateString('pt-BR');
            } else {
                dataFormatada = dados.data; 
            }
        }

        // Define imagem
        const estiloBackground = imagemUrl 
            ? `background-image: url('${imagemUrl}');` 
            : `background-color: #eee; display: flex; align-items: center; justify-content: center;`;

        const conteudoSemImagem = imagemUrl ? '' : '<span class="material-symbols-outlined" style="color:#ccc; font-size:40px;">image</span>';

        // Cria o HTML
        const article = document.createElement('article');
        article.className = 'news-card'; 
        
        // Link de destino (ajuste a pasta se necessário)
        const linkDestino = `view_notice/view.html?id=${dados.id}`;

        article.innerHTML = `
            <a href="${linkDestino}" style="text-decoration: none; color: inherit; display: flex; flex-direction: column; height: 100%;">
                <div class="card-image" style="${estiloBackground} background-size: cover; background-position: center; height: 200px;">
                    ${conteudoSemImagem}
                </div>
                <div class="card-content" style="padding: 20px; flex-grow: 1; display: flex; flex-direction: column;">
                    <div class="meta" style="margin-bottom: 10px;">
                        <span class="tag" style="font-size: 0.75rem; font-weight: 700; color: #3994ef; text-transform: uppercase;">${dados.tipo || 'Geral'}</span>
                    </div>
                    <h3 style="font-size: 1.25rem; margin-bottom: 15px; line-height: 1.4; color: #111;">${tituloReal}</h3>
                    
                    <div class="card-footer" style="margin-top: auto; display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem; color: #666; border-top: 1px solid #f0f0f0; padding-top: 15px;">
                        <span>${dataFormatada}</span>
                        <span style="color: #3994ef; font-weight: 600;">Ler mais →</span>
                    </div>
                </div>
            </a>
        `;

        containerNoticias.appendChild(article);
    };

    // ==========================================
    // 4. FUNÇÕES UTILITÁRIAS
    // ==========================================
    function tratarLinkImagem(url) {
        if (!url || url.trim() === "") return null;
        let idArquivo = null;
        if (url.includes("/d/")) {
            const match = url.match(/\/d\/(.+?)\//);
            if (match) idArquivo = match[1];
        } else if (url.includes("id=")) {
            const match = url.match(/id=([a-zA-Z0-9_-]+)/);
            if (match) idArquivo = match[1];
        }
        if (idArquivo) return `https://lh3.googleusercontent.com/d/${idArquivo}`;
        return url;
    }

    // Login e Mobile
    const btnMobile = document.getElementById('mobile-menu-btn');
    const menuMobile = document.getElementById('mobile-menu');
    if (btnMobile && menuMobile) {
        btnMobile.addEventListener('click', () => menuMobile.classList.toggle('active'));
    }

    const linkDev = document.getElementById('link-dev');
    if (linkDev) {
        linkDev.addEventListener('click', (e) => {
            e.preventDefault(); 
            const senha = prompt("Digite a senha de acesso:");
            if (senha) {
                fetch(`${API_URL}?action=login&senha=${encodeURIComponent(senha)}`)
                    .then(r => r.json())
                    .then(d => { if(d.auth) window.location.href = "new_notice/notice.html"; else alert("Senha incorreta."); });
            }
        });
    }

    // Iniciar
    carregarNoticias();
});