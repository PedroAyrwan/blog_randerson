document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 0. CONFIGURAÇÃO
    // ==========================================
    const API_URL = "https://script.google.com/macros/s/AKfycbytmiUbiAlM1JUwy5DOm2JhZKylAxc-KsMCH5kwFVxDskQQURgxp52a9ACucsc_hK-J/exec";
    
    // Define a data de hoje automaticamente
    const dateInput = document.getElementById('news-date');
    if (dateInput) {
        dateInput.valueAsDate = new Date();
    }

    // ==========================================
    // 1. INICIALIZAR O EDITOR (QUILL)
    // ==========================================
    // Isso transforma a div #editor-container no Word
    var quill = new Quill('#editor-container', {
        theme: 'snow',
        placeholder: 'Escreva o conteúdo da notícia aqui...',
        modules: {
            toolbar: [
                ['bold', 'italic', 'underline', 'strike'],        // Negrito, Itálico...
                [{ 'header': 1 }, { 'header': 2 }],               // Títulos
                [{ 'list': 'ordered'}, { 'list': 'bullet' }],     // Listas
                [{ 'align': [] }],                                // Alinhamento
                [{ 'color': [] }, { 'background': [] }],          // Cores
                ['link', 'clean']                                 // Link e Limpar
            ]
        }
    });

    // ==========================================
    // 2. PREVIEW DA IMAGEM
    // ==========================================
    const fileInput = document.getElementById('news-image');
    const imgPreview = document.getElementById('img-preview');
    const previewContainer = document.getElementById('preview-container');
    
    let arquivoBase64 = null;
    let nomeArquivo = null;
    let tipoArquivo = null;

    if (fileInput) {
        fileInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                nomeArquivo = file.name;
                tipoArquivo = file.type;

                const reader = new FileReader();
                reader.onload = function(e) {
                    // Mostra a prévia na tela
                    imgPreview.src = e.target.result;
                    previewContainer.style.display = 'block';
                    
                    // Prepara o código para envio (remove o cabeçalho data:image...)
                    arquivoBase64 = e.target.result.split(',')[1];
                }
                reader.readAsDataURL(file);
            }
        });
    }

    // ==========================================
    // 3. ENVIAR NOTÍCIA (BOTÃO PUBLICAR)
    // ==========================================
    const btnPublish = document.getElementById('btn-publish');
    const statusMsg = document.getElementById('status-msg');

    if (btnPublish) {
        btnPublish.addEventListener('click', () => {
            // 1. Coleta os dados dos inputs
            const titulo = document.getElementById('news-title').value;
            const tipo = document.getElementById('news-type').value; // Atenção: no HTML novo é news-type
            const data = document.getElementById('news-date').value;
            
            // 2. CAPTURA O CONTEÚDO DO EDITOR QUILL
            // O .root.innerHTML pega o texto já com as tags <b>, <i>, <p>, etc.
            const conteudo = quill.root.innerHTML;

            // 3. Validação simples
            // O Quill vazio as vezes retorna '<p><br></p>', então verificamos isso
            if (!titulo || !conteudo || conteudo === '<p><br></p>') {
                alert("Por favor, preencha o título e o conteúdo da notícia.");
                return;
            }

            // 4. Feedback visual (Carregando)
            btnPublish.disabled = true;
            btnPublish.innerHTML = '<span class="material-symbols-outlined" style="animation: spin 1s infinite linear;">sync</span> Enviando...';
            statusMsg.innerText = "Fazendo upload e salvando...";
            statusMsg.style.color = "#666";

            // 5. Objeto para envio
            const payload = {
                titulo: titulo,
                tipo: tipo,
                data: data,
                conteudo: conteudo, // Aqui vai o HTML rico
                valor: 0,
                
                // Dados da Imagem
                arquivoBase64: arquivoBase64,
                nomeArquivo: nomeArquivo,
                mimeType: tipoArquivo
            };

            // 6. Envio para a API (Google Apps Script)
            fetch(API_URL, {
                method: "POST",
                mode: "no-cors",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })
            .then(() => {
                // SUCESSO
                statusMsg.innerText = "✅ Notícia publicada com sucesso!";
                statusMsg.style.color = "green";
                btnPublish.innerHTML = '<span class="material-symbols-outlined">check</span> Publicado!';
                
                // Limpa o formulário após 2.5 segundos
                setTimeout(() => {
                    document.getElementById('news-title').value = "";
                    quill.setContents([]); // Limpa o editor Quill
                    fileInput.value = "";
                    previewContainer.style.display = 'none';
                    arquivoBase64 = null;
                    
                    // Restaura botão
                    btnPublish.disabled = false;
                    btnPublish.innerHTML = '<span class="material-symbols-outlined">upload</span> Publicar Notícia';
                    statusMsg.innerText = "";
                }, 2500);
            })
            .catch(error => {
                // ERRO
                console.error("Erro:", error);
                statusMsg.innerText = "❌ Erro ao publicar. Verifique sua internet.";
                statusMsg.style.color = "red";
                btnPublish.disabled = false;
                btnPublish.innerHTML = '<span class="material-symbols-outlined">refresh</span> Tentar Novamente';
            });
        });
    }
});