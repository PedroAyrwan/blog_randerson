document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. CONFIGURAÇÃO
    // ==========================================
    
    // Seu Link da API
    const API_URL = "https://script.google.com/macros/s/AKfycbytmiUbiAlM1JUwy5DOm2JhZKylAxc-KsMCH5kwFVxDskQQURgxp52a9ACucsc_hK-J/exec"; 

    // Elementos da tela
    const loadingState = document.getElementById('loading-state');
    const articleContent = document.getElementById('article-content');

    // ==========================================
    // 2. LÓGICA DE INICIALIZAÇÃO
    // ==========================================

    const params = new URLSearchParams(window.location.search);
    const idNoticia = params.get('id');

    // Se não tem ID, volta para a Home
    if (!idNoticia) {
        window.location.href = '../index.html'; 
        return;
    }

    // ==========================================
    // 3. BUSCA DE DADOS (FETCH)
    // ==========================================
    fetch(API_URL)
        .then(response => response.json())
        .then(data => {
            const noticiaEncontrada = data.find(item => String(item.id) === String(idNoticia));

            if (noticiaEncontrada) {
                renderizarNoticia(noticiaEncontrada);
            } else {
                exibirErro("Notícia não encontrada.");
                setTimeout(() => window.location.href = '../index.html', 3000);
            }
        })
        .catch(erro => {
            console.error("Erro na busca:", erro);
            exibirErro("Erro ao carregar a notícia. Verifique sua conexão.");
        });

    // ==========================================
    // 4. RENDERIZAÇÃO NA TELA
    // ==========================================
    const renderizarNoticia = (dados) => {
        // Esconde o loading e mostra o artigo
        loadingState.style.display = 'none';
        articleContent.style.display = 'block';

        // Atualiza Título da Aba
        document.title = `${dados.titulo} | Randerson Rodrigues`;

        // Preenche Textos Básicos
        document.getElementById('post-category').innerText = dados.tipo || 'Geral';
        document.getElementById('post-title').innerText = dados.titulo;
        
        // Formata Data
        if (dados.data) {
            const dataObj = new Date(dados.data);
            const dataFormatada = new Date(dataObj.valueOf() + dataObj.getTimezoneOffset() * 60000);
            document.getElementById('post-date').innerText = !isNaN(dataFormatada) 
                ? dataFormatada.toLocaleDateString('pt-BR') 
                : dados.data;
        }

        // --- TRATAMENTO DE IMAGEM (CORREÇÃO DEFINITIVA) ---
        const imgElement = document.getElementById('post-image');
        
        // Usa a nova função que força o link rápido
        const linkCorrigido = tratarLinkImagem(dados.imagem);

        if (linkCorrigido) {
            imgElement.src = linkCorrigido;
            imgElement.alt = dados.titulo;

            // Se der erro (ex: link quebrado), esconde a imagem
            imgElement.onerror = function() {
                this.parentElement.style.display = 'none';
            };
        } else {
            // Se não tiver imagem na planilha, esconde o container
            const containerImg = document.querySelector('.article-image-container');
            if(containerImg) containerImg.style.display = 'none';
        }

        // Formatação do Texto (Coluna G)
        const corpoTexto = document.getElementById('post-body');
        
        if (dados.conteudo && dados.conteudo.trim() !== "") {
            const conteudoFormatado = dados.conteudo
                .replace(/\n\n/g, '</p><p>')
                .replace(/\n/g, '<br>')
                .replace(/^/, '<p>')
                .replace(/$/, '</p>');

            corpoTexto.innerHTML = conteudoFormatado;
        } else {
            corpoTexto.innerHTML = `<p style="font-style:italic; color:#666;">Sem conteúdo adicional.</p>`;
        }
    };

    // ==========================================
    // 5. FUNÇÕES AUXILIARES
    // ==========================================

    const exibirErro = (mensagem) => {
        loadingState.innerHTML = `
            <span class="material-symbols-outlined" style="font-size: 40px; color: #ef4444; margin-bottom: 10px;">error</span>
            <p style="color: #ef4444; font-weight: bold;">${mensagem}</p>
        `;
    };

    // 🚀 FUNÇÃO NOVA: Transforma o link do Drive em um link de CDN (Muito mais rápido)
    function tratarLinkImagem(url) {
        if (!url || url.trim() === "") return null;

        let idArquivo = null;

        // Tenta achar o ID no formato ".../d/ID/view"
        if (url.includes("/d/")) {
            const match = url.match(/\/d\/(.+?)\//);
            if (match) idArquivo = match[1];
        }
        // Tenta achar o ID no formato "id=ID"
        else if (url.includes("id=")) {
            const match = url.match(/id=([a-zA-Z0-9_-]+)/);
            if (match) idArquivo = match[1];
        }

        // Se achou o ID, retorna o link "lh3" que não bloqueia
        if (idArquivo) {
            return `https://lh3.googleusercontent.com/d/${idArquivo}`;
        }

        // Se não for do Drive, retorna o link original
        return url;
    }
});