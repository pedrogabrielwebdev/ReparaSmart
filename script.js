/* REPARA SMART - SCRIPT.JS */

const CONFIG = { whatsappNumber: '5519997754502', storageKey: 'reparasmart_produtos' };
let produtos = [];
let filtrosAtivos = { categoria: 'todos', marcas: [], condicoes: [], precoMin: null, precoMax: null };

const Utils = {
    formatCurrency(value) { return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value); },
    generateId() { return Date.now().toString(36) + Math.random().toString(36).substr(2); },
    debounce(func, wait) { let timeout; return function(...args) { clearTimeout(timeout); timeout = setTimeout(() => func(...args), wait); }; },
    getWhatsAppLink(message) { return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`; }
};

const DataManager = {
    save(data) { try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(data)); return true; } catch(e) { return false; } },
    load() { try { const data = localStorage.getItem(CONFIG.storageKey); return data ? JSON.parse(data) : []; } catch(e) { return []; } },
    exportJSON() {
        const blob = new Blob([JSON.stringify(this.load(), null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = `reparasmart_produtos_${new Date().toISOString().split('T')[0]}.json`; a.click();
    },
    importJSON(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => { try { const data = JSON.parse(e.target.result); if(Array.isArray(data)) { this.save(data); resolve(data); } else reject(new Error('Formato inválido')); } catch(err) { reject(err); } };
            reader.onerror = () => reject(new Error('Erro ao ler'));
            reader.readAsText(file);
        });
    }
};

const Toast = {
    container: null,
    init() { this.container = document.getElementById('toastContainer'); if(!this.container) { this.container = document.createElement('div'); this.container.className = 'toast-container'; this.container.id = 'toastContainer'; document.body.appendChild(this.container); } },
    show(message, type = 'success', duration = 3000) {
        if(!this.container) this.init();
        const toast = document.createElement('div'); toast.className = `toast ${type}`;
        toast.innerHTML = `<span>${type === 'success' ? '✓' : type === 'error' ? '✕' : '⚠'}</span><span>${message}</span>`;
        this.container.appendChild(toast);
        setTimeout(() => { toast.style.animation = 'slideIn 0.3s ease reverse'; setTimeout(() => toast.remove(), 300); }, duration);
    }
};

const Header = {
    init() {
        this.header = document.getElementById('header');
        this.menuToggle = document.getElementById('menuToggle');
        this.nav = document.getElementById('nav');
        this.menuToggle?.addEventListener('click', () => this.toggleMenu());
        window.addEventListener('scroll', Utils.debounce(() => { this.header?.classList.toggle('scrolled', window.scrollY > 50); }, 10));
        document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => this.closeMenu()));
        document.addEventListener('click', (e) => { if(this.nav?.classList.contains('active') && !this.nav.contains(e.target) && !this.menuToggle?.contains(e.target)) this.closeMenu(); });
    },
    toggleMenu() { this.menuToggle?.classList.toggle('active'); this.nav?.classList.toggle('active'); document.body.style.overflow = this.nav?.classList.contains('active') ? 'hidden' : ''; },
    closeMenu() { this.menuToggle?.classList.remove('active'); this.nav?.classList.remove('active'); document.body.style.overflow = ''; }
};

const FAQ = {
    init() {
        document.querySelectorAll('.faq-item').forEach(item => {
            item.querySelector('.faq-question')?.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));
                if(!isActive) item.classList.add('active');
            });
        });
    }
};

const Slider = {
    track: null, cards: [], currentIndex: 0, dotsContainer: null, autoplayInterval: null,
    init() {
        this.track = document.querySelector('.slider-track'); this.cards = document.querySelectorAll('.depoimento-card'); this.dotsContainer = document.getElementById('sliderDots');
        if(!this.track || !this.cards.length) return;
        this.createDots(); this.bindEvents(); this.startAutoplay(); this.updateView();
    },
    createDots() {
        if(!this.dotsContainer) return;
        const visibleCards = this.getVisibleCards(); const totalDots = Math.ceil(this.cards.length / visibleCards);
        this.dotsContainer.innerHTML = '';
        for(let i = 0; i < totalDots; i++) { const dot = document.createElement('div'); dot.className = `slider-dot ${i === 0 ? 'active' : ''}`; dot.addEventListener('click', () => this.goTo(i)); this.dotsContainer.appendChild(dot); }
    },
    getVisibleCards() { if(window.innerWidth <= 640) return 1; if(window.innerWidth <= 1024) return 2; return 3; },
    bindEvents() {
        document.querySelector('.slider-prev')?.addEventListener('click', () => this.prev());
        document.querySelector('.slider-next')?.addEventListener('click', () => this.next());
        this.track?.addEventListener('mouseenter', () => this.stopAutoplay());
        this.track?.addEventListener('mouseleave', () => this.startAutoplay());
        window.addEventListener('resize', Utils.debounce(() => { this.createDots(); this.updateView(); }, 200));
    },
    prev() { const max = Math.ceil(this.cards.length / this.getVisibleCards()) - 1; this.currentIndex = this.currentIndex > 0 ? this.currentIndex - 1 : max; this.updateView(); },
    next() { const max = Math.ceil(this.cards.length / this.getVisibleCards()) - 1; this.currentIndex = this.currentIndex < max ? this.currentIndex + 1 : 0; this.updateView(); },
    goTo(index) { this.currentIndex = index; this.updateView(); },
    updateView() {
        if(!this.track) return;
        const cardWidth = this.cards[0]?.offsetWidth || 0; const offset = this.currentIndex * (cardWidth + 32) * this.getVisibleCards();
        this.track.style.transform = `translateX(-${offset}px)`;
        this.dotsContainer?.querySelectorAll('.slider-dot').forEach((dot, i) => dot.classList.toggle('active', i === this.currentIndex));
    },
    startAutoplay() { this.stopAutoplay(); this.autoplayInterval = setInterval(() => this.next(), 5000); },
    stopAutoplay() { if(this.autoplayInterval) { clearInterval(this.autoplayInterval); this.autoplayInterval = null; } }
};

const ContactForm = {
    init() {
        const form = document.getElementById('contatoForm');
        form?.addEventListener('submit', (e) => {
            e.preventDefault();
            const nome = document.getElementById('nome')?.value;
            const telefone = document.getElementById('telefone')?.value;
            const mensagem = document.getElementById('mensagem')?.value;
            window.open(Utils.getWhatsAppLink(`Olá! Meu nome é ${nome}.\n\nTelefone: ${telefone}\n\nMensagem: ${mensagem}`), '_blank');
            form.reset(); Toast.show('Redirecionando para o WhatsApp...', 'success');
        });
        document.getElementById('telefone')?.addEventListener('input', (e) => {
            let v = e.target.value.replace(/\D/g, '');
            if(v.length <= 11) { v = v.replace(/^(\d{2})(\d)/g, '($1) $2'); v = v.replace(/(\d{5})(\d)/, '$1-$2'); }
            e.target.value = v;
        });
    }
};

const Modal = {
    activeModal: null,
    open(modalId) {
        const modal = document.getElementById(modalId); if(!modal) return;
        modal.classList.add('active'); document.body.style.overflow = 'hidden'; this.activeModal = modal;
        modal.querySelector('.modal-overlay')?.addEventListener('click', () => this.close());
        modal.querySelector('.modal-close')?.addEventListener('click', () => this.close());
        document.addEventListener('keydown', this.handleEsc);
    },
    close() { if(this.activeModal) { this.activeModal.classList.remove('active'); document.body.style.overflow = ''; this.activeModal = null; } document.removeEventListener('keydown', this.handleEsc); },
    handleEsc(e) { if(e.key === 'Escape') Modal.close(); },
    confirm(title, message, onConfirm) {
        const modal = document.getElementById('confirmModal'); if(!modal) return;
        document.getElementById('confirmTitle').textContent = title;
        document.getElementById('confirmMessage').textContent = message;
        const confirmBtn = document.getElementById('confirmOk'), cancelBtn = document.getElementById('confirmCancel');
        const handleConfirm = () => { onConfirm(); Modal.close(); cleanup(); };
        const handleCancel = () => { Modal.close(); cleanup(); };
        const cleanup = () => { confirmBtn?.removeEventListener('click', handleConfirm); cancelBtn?.removeEventListener('click', handleCancel); };
        confirmBtn?.addEventListener('click', handleConfirm); cancelBtn?.addEventListener('click', handleCancel);
        this.open('confirmModal');
    }
};

const ProdutosPage = {
    init() {
        if(!document.querySelector('.produtos-page')) return;
        produtos = DataManager.load(); this.bindEvents(); this.checkUrlParams(); this.renderProdutos();
    },
    bindEvents() {
        const filtrosSidebar = document.getElementById('filtrosSidebar');
        document.getElementById('filtrosToggle')?.addEventListener('click', () => { filtrosSidebar?.classList.add('active'); document.body.style.overflow = 'hidden'; });
        document.getElementById('filtrosClose')?.addEventListener('click', () => { filtrosSidebar?.classList.remove('active'); document.body.style.overflow = ''; });
        document.querySelectorAll('input[name="categoria"]').forEach(input => input.addEventListener('change', (e) => { filtrosAtivos.categoria = e.target.value; this.renderProdutos(); }));
        document.querySelectorAll('input[name="marca"]').forEach(input => input.addEventListener('change', () => { filtrosAtivos.marcas = Array.from(document.querySelectorAll('input[name="marca"]:checked')).map(i => i.value); this.renderProdutos(); }));
        document.querySelectorAll('input[name="condicao"]').forEach(input => input.addEventListener('change', () => { filtrosAtivos.condicoes = Array.from(document.querySelectorAll('input[name="condicao"]:checked')).map(i => i.value); this.renderProdutos(); }));
        document.getElementById('aplicarFiltros')?.addEventListener('click', () => { filtrosAtivos.precoMin = parseFloat(document.getElementById('precoMin')?.value) || null; filtrosAtivos.precoMax = parseFloat(document.getElementById('precoMax')?.value) || null; filtrosSidebar?.classList.remove('active'); document.body.style.overflow = ''; this.renderProdutos(); });
        document.getElementById('limparFiltros')?.addEventListener('click', () => this.clearFilters());
        document.getElementById('ordenar')?.addEventListener('change', () => this.renderProdutos());
    },
    checkUrlParams() { const cat = new URLSearchParams(window.location.search).get('categoria'); if(cat) { filtrosAtivos.categoria = cat; const r = document.querySelector(`input[name="categoria"][value="${cat}"]`); if(r) r.checked = true; } },
    clearFilters() {
        filtrosAtivos = { categoria: 'todos', marcas: [], condicoes: [], precoMin: null, precoMax: null };
        document.querySelector('input[name="categoria"][value="todos"]').checked = true;
        document.querySelectorAll('input[name="marca"], input[name="condicao"]').forEach(i => i.checked = false);
        document.getElementById('precoMin').value = ''; document.getElementById('precoMax').value = '';
        this.renderProdutos();
    },
    filterProdutos() {
        return produtos.filter(p => {
            if(!p.ativo) return false;
            if(filtrosAtivos.categoria !== 'todos' && p.categoria !== filtrosAtivos.categoria) return false;
            if(filtrosAtivos.marcas.length && !filtrosAtivos.marcas.includes(p.marca)) return false;
            if(filtrosAtivos.condicoes.length && !filtrosAtivos.condicoes.includes(p.condicao)) return false;
            if(filtrosAtivos.precoMin && p.preco < filtrosAtivos.precoMin) return false;
            if(filtrosAtivos.precoMax && p.preco > filtrosAtivos.precoMax) return false;
            return true;
        });
    },
    sortProdutos(filtered) {
        const sortBy = document.getElementById('ordenar')?.value || 'relevancia';
        switch(sortBy) {
            case 'menor-preco': return filtered.sort((a,b) => a.preco - b.preco);
            case 'maior-preco': return filtered.sort((a,b) => b.preco - a.preco);
            case 'nome-az': return filtered.sort((a,b) => a.nome.localeCompare(b.nome));
            case 'nome-za': return filtered.sort((a,b) => b.nome.localeCompare(a.nome));
            default: return filtered.sort((a,b) => (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0));
        }
    },
    renderProdutos() {
        const grid = document.getElementById('produtosGrid'), empty = document.getElementById('produtosEmpty'), loading = document.getElementById('produtosLoading'), count = document.getElementById('produtosCount');
        if(!grid) return; loading.style.display = 'none';
        let filtered = this.sortProdutos(this.filterProdutos());
        count.textContent = filtered.length;
        if(filtered.length === 0) { grid.innerHTML = ''; empty.style.display = 'block'; return; }
        empty.style.display = 'none';
        grid.innerHTML = filtered.map(p => this.renderProdutoCard(p)).join('');
        grid.querySelectorAll('.produto-card').forEach(card => {
            const id = card.dataset.id;
            card.querySelector('.btn-ver')?.addEventListener('click', (e) => { e.preventDefault(); this.openProdutoModal(id); });
            card.querySelector('.btn-whatsapp')?.addEventListener('click', (e) => { e.preventDefault(); const pr = produtos.find(p => p.id === id); if(pr) window.open(Utils.getWhatsAppLink(`Olá! Tenho interesse no produto: ${pr.nome} - ${Utils.formatCurrency(pr.preco)}`), '_blank'); });
        });
    },
    renderProdutoCard(p) {
        const badges = [];
        if(p.destaque) badges.push('<span class="produto-badge badge-destaque">⭐ Destaque</span>');
        if(p.condicao === 'novo') badges.push('<span class="produto-badge badge-novo">Novo</span>');
        if(p.condicao === 'seminovo') badges.push('<span class="produto-badge badge-seminovo">Seminovo</span>');
        if(p.precoAntigo && p.precoAntigo > p.preco) badges.push('<span class="produto-badge badge-oferta">Oferta</span>');
        return `<article class="produto-card" data-id="${p.id}"><figure class="produto-image"><img src="${p.imagem || ''}" alt="${p.nome}" loading="lazy"><div class="produto-badges">${badges.join('')}</div></figure><div class="produto-content"><span class="produto-marca">${p.marca}</span><h3 class="produto-nome">${p.nome}</h3><div class="produto-preco">${p.precoAntigo ? `<span class="preco-antigo">${Utils.formatCurrency(p.precoAntigo)}</span>` : ''}<span class="preco-atual">${Utils.formatCurrency(p.preco)}</span></div><div class="produto-actions"><button class="btn btn-secondary btn-ver">Ver Mais</button><button class="btn btn-primary btn-whatsapp">📲 Comprar</button></div></div></article>`;
    },
    openProdutoModal(id) {
        const p = produtos.find(pr => pr.id === id); if(!p) return;
        const modalBody = document.getElementById('modalBody'); if(!modalBody) return;
        modalBody.innerHTML = `<div class="produto-detail"><figure class="produto-detail-image"><img src="${p.imagem || ''}" alt="${p.nome}"></figure><div class="produto-detail-info"><span class="produto-marca">${p.marca}</span><h2>${p.nome}</h2><div class="produto-detail-meta"><span>${p.condicao === 'novo' ? '✓ Novo' : '✓ Seminovo'}</span><span>${p.categoria}</span>${p.cor ? `<span>${p.cor}</span>` : ''}<span>Estoque: ${p.estoque}</span></div><div class="produto-detail-preco">${p.precoAntigo ? `<span class="preco-antigo">${Utils.formatCurrency(p.precoAntigo)}</span>` : ''}<span class="preco-atual">${Utils.formatCurrency(p.preco)}</span></div>${p.descricao ? `<p class="produto-detail-desc">${p.descricao}</p>` : ''}<a href="${Utils.getWhatsAppLink(`Olá! Tenho interesse no produto: ${p.nome} - ${Utils.formatCurrency(p.preco)}`)}" class="btn btn-primary btn-large btn-full" target="_blank" rel="noopener">📲 Comprar pelo WhatsApp</a></div></div>`;
        Modal.open('produtoModal');
    }
};

const AdminPage = {
    editingId: null,
    init() {
        if(!document.querySelector('.admin-page')) return;
        produtos = DataManager.load(); this.bindEvents(); this.updateStats(); this.renderTable();
        if(produtos.length === 0) this.loadSampleProducts();
    },
    bindEvents() {
        document.getElementById('produtoForm')?.addEventListener('submit', (e) => { e.preventDefault(); this.saveProduto(); });
        document.getElementById('btnCancelar')?.addEventListener('click', () => this.resetForm());
        document.getElementById('buscarProduto')?.addEventListener('input', Utils.debounce(() => this.renderTable(), 300));
        document.getElementById('filtroCategoria')?.addEventListener('change', () => this.renderTable());
        document.getElementById('exportarProdutos')?.addEventListener('click', () => { DataManager.exportJSON(); Toast.show('Produtos exportados!', 'success'); });
        const importFile = document.getElementById('importarFile');
        document.getElementById('importarProdutos')?.addEventListener('click', () => importFile?.click());
        importFile?.addEventListener('change', async (e) => { const f = e.target.files[0]; if(!f) return; try { produtos = await DataManager.importJSON(f); this.updateStats(); this.renderTable(); Toast.show('Importado!', 'success'); } catch(err) { Toast.show('Erro: ' + err.message, 'error'); } e.target.value = ''; });
        document.getElementById('limparTodos')?.addEventListener('click', () => { Modal.confirm('Limpar Tudo', 'Remover TODOS os produtos?', () => { produtos = []; DataManager.save(produtos); this.updateStats(); this.renderTable(); Toast.show('Removidos!', 'warning'); }); });
    },
    saveProduto() {
        const id = document.getElementById('produtoId').value;
        const produto = {
            id: id || Utils.generateId(),
            nome: document.getElementById('produtoNome').value.trim(),
            categoria: document.getElementById('produtoCategoria').value,
            marca: document.getElementById('produtoMarca').value,
            preco: parseFloat(document.getElementById('produtoPreco').value),
            precoAntigo: parseFloat(document.getElementById('produtoPrecoAntigo').value) || null,
            estoque: parseInt(document.getElementById('produtoEstoque').value),
            condicao: document.getElementById('produtoCondicao').value,
            cor: document.getElementById('produtoCor').value.trim(),
            descricao: document.getElementById('produtoDescricao').value.trim(),
            imagem: document.getElementById('produtoImagem').value.trim(),
            destaque: document.getElementById('produtoDestaque').checked,
            ativo: document.getElementById('produtoAtivo').checked,
            updatedAt: new Date().toISOString()
        };
        if(id) { const idx = produtos.findIndex(p => p.id === id); if(idx !== -1) { produto.createdAt = produtos[idx].createdAt; produtos[idx] = produto; } Toast.show('Atualizado!', 'success'); }
        else { produto.createdAt = new Date().toISOString(); produtos.push(produto); Toast.show('Adicionado!', 'success'); }
        DataManager.save(produtos); this.resetForm(); this.updateStats(); this.renderTable();
    },
    editProduto(id) {
        const p = produtos.find(pr => pr.id === id); if(!p) return;
        this.editingId = id;
        document.getElementById('produtoId').value = p.id;
        document.getElementById('produtoNome').value = p.nome;
        document.getElementById('produtoCategoria').value = p.categoria;
        document.getElementById('produtoMarca').value = p.marca;
        document.getElementById('produtoPreco').value = p.preco;
        document.getElementById('produtoPrecoAntigo').value = p.precoAntigo || '';
        document.getElementById('produtoEstoque').value = p.estoque;
        document.getElementById('produtoCondicao').value = p.condicao;
        document.getElementById('produtoCor').value = p.cor || '';
        document.getElementById('produtoDescricao').value = p.descricao || '';
        document.getElementById('produtoImagem').value = p.imagem || '';
        document.getElementById('produtoDestaque').checked = p.destaque;
        document.getElementById('produtoAtivo').checked = p.ativo;
        document.getElementById('formTitle').textContent = '✏️ Editar Produto';
        document.getElementById('btnSalvar').textContent = '💾 Atualizar';
        document.getElementById('btnCancelar').style.display = 'block';
        document.querySelector('.admin-form-section')?.scrollIntoView({ behavior: 'smooth' });
    },
    deleteProduto(id) { const p = produtos.find(pr => pr.id === id); if(!p) return; Modal.confirm('Excluir', `Excluir "${p.nome}"?`, () => { produtos = produtos.filter(pr => pr.id !== id); DataManager.save(produtos); this.updateStats(); this.renderTable(); Toast.show('Excluído!', 'success'); }); },
    resetForm() {
        this.editingId = null; document.getElementById('produtoForm').reset(); document.getElementById('produtoId').value = ''; document.getElementById('produtoAtivo').checked = true;
        document.getElementById('formTitle').textContent = '➕ Adicionar Produto'; document.getElementById('btnSalvar').textContent = '💾 Salvar Produto'; document.getElementById('btnCancelar').style.display = 'none';
    },
    updateStats() {
        document.getElementById('totalProdutos').textContent = produtos.length;
        document.getElementById('totalCelulares').textContent = produtos.filter(p => p.categoria === 'celulares').length;
        document.getElementById('totalTablets').textContent = produtos.filter(p => p.categoria === 'tablets').length;
        document.getElementById('totalAcessorios').textContent = produtos.filter(p => p.categoria === 'acessorios').length;
    },
    renderTable() {
        const tbody = document.getElementById('produtosTableBody'), empty = document.getElementById('adminEmpty');
        if(!tbody) return;
        const search = document.getElementById('buscarProduto')?.value.toLowerCase() || '';
        const cat = document.getElementById('filtroCategoria')?.value || '';
        let filtered = produtos.filter(p => { if(search && !p.nome.toLowerCase().includes(search)) return false; if(cat && p.categoria !== cat) return false; return true; });
        if(filtered.length === 0) { tbody.innerHTML = ''; if(empty) empty.style.display = 'block'; return; }
        if(empty) empty.style.display = 'none';
        tbody.innerHTML = filtered.map(p => `<tr><td><div class="table-produto"><div class="table-produto-img"><img src="${p.imagem || ''}" alt="${p.nome}"></div><div class="table-produto-info"><strong>${p.nome}</strong><span>${p.marca}${p.cor ? ' • ' + p.cor : ''}</span></div></div></td><td>${p.categoria}</td><td>${Utils.formatCurrency(p.preco)}</td><td><span class="status-badge ${p.estoque <= 2 ? 'status-baixo' : 'status-ativo'}">${p.estoque} un.</span></td><td><span class="status-badge ${p.ativo ? 'status-ativo' : 'status-inativo'}">${p.ativo ? 'Ativo' : 'Inativo'}</span></td><td><div class="table-actions"><button class="btn-edit" data-id="${p.id}">✏️</button><button class="btn-delete" data-id="${p.id}">🗑️</button></div></td></tr>`).join('');
        tbody.querySelectorAll('.btn-edit').forEach(btn => btn.addEventListener('click', () => this.editProduto(btn.dataset.id)));
        tbody.querySelectorAll('.btn-delete').forEach(btn => btn.addEventListener('click', () => this.deleteProduto(btn.dataset.id)));
    },
    loadSampleProducts() {
        produtos = [
            { id: Utils.generateId(), nome: 'iPhone 14 Pro Max 256GB', categoria: 'celulares', marca: 'apple', preco: 6499, precoAntigo: 7299, estoque: 3, condicao: 'seminovo', cor: 'Preto', descricao: 'Excelente estado, bateria 92%', imagem: '', destaque: true, ativo: true, createdAt: new Date().toISOString() },
            { id: Utils.generateId(), nome: 'Samsung Galaxy S23 Ultra 512GB', categoria: 'celulares', marca: 'samsung', preco: 5299, precoAntigo: null, estoque: 2, condicao: 'novo', cor: 'Verde', descricao: 'Lacrado com nota', imagem: '', destaque: true, ativo: true, createdAt: new Date().toISOString() },
            { id: Utils.generateId(), nome: 'Xiaomi Redmi Note 12 Pro 128GB', categoria: 'celulares', marca: 'xiaomi', preco: 1599, precoAntigo: 1899, estoque: 5, condicao: 'novo', cor: 'Azul', descricao: 'Lacrado', imagem: '', destaque: false, ativo: true, createdAt: new Date().toISOString() },
            { id: Utils.generateId(), nome: 'iPad Air 5ª Geração 64GB', categoria: 'tablets', marca: 'apple', preco: 4199, precoAntigo: null, estoque: 1, condicao: 'seminovo', cor: 'Cinza', descricao: 'Impecável', imagem: '', destaque: true, ativo: true, createdAt: new Date().toISOString() },
            { id: Utils.generateId(), nome: 'Carregador Turbo 65W USB-C', categoria: 'acessorios', marca: 'outros', preco: 89.90, precoAntigo: 129.90, estoque: 15, condicao: 'novo', cor: 'Branco', descricao: 'Universal', imagem: '', destaque: false, ativo: true, createdAt: new Date().toISOString() },
            { id: Utils.generateId(), nome: 'Película Vidro iPhone 15 Pro', categoria: 'acessorios', marca: 'apple', preco: 39.90, precoAntigo: null, estoque: 20, condicao: 'novo', cor: '', descricao: 'Proteção 3D', imagem: '', destaque: false, ativo: true, createdAt: new Date().toISOString() }
        ];
        DataManager.save(produtos); this.updateStats(); this.renderTable();
    }
};

const SmoothScroll = {
    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href'); if(href === '#') return;
                const target = document.querySelector(href);
                if(target) { e.preventDefault(); const h = document.getElementById('header')?.offsetHeight || 80; window.scrollTo({ top: target.getBoundingClientRect().top + window.pageYOffset - h, behavior: 'smooth' }); }
            });
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    Toast.init(); Header.init(); SmoothScroll.init(); FAQ.init(); Slider.init(); ContactForm.init(); ProdutosPage.init(); AdminPage.init();
});

// ==========================================
// PÁGINA DE LOGIN/CADASTRO
// ==========================================
const AuthPage = {
    init() {
        if (!document.querySelector('.auth-page')) return;
        
        this.bindTabs();
        this.bindForms();
        this.bindPasswordToggle();
        this.bindPhoneMask();
    },

    bindTabs() {
        const tabs = document.querySelectorAll('.auth-tab');
        const forms = document.querySelectorAll('.auth-form');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const target = tab.dataset.tab;

                tabs.forEach(t => t.classList.remove('active'));
                forms.forEach(f => f.classList.remove('active'));

                tab.classList.add('active');
                document.querySelector(`[data-form="${target}"]`)?.classList.add('active');
            });
        });

        // Switch form buttons
        document.querySelectorAll('.switch-form').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.target;
                document.querySelector(`[data-tab="${target}"]`)?.click();
            });
        });
    },

    bindForms() {
        // Login form
        document.getElementById('loginForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const senha = document.getElementById('loginSenha').value;

            // Simular login (em produção, conectar com backend)
            const users = JSON.parse(localStorage.getItem('reparasmart_users') || '[]');
            const user = users.find(u => u.email === email && u.senha === senha);

            if (user) {
                localStorage.setItem('reparasmart_logged', JSON.stringify(user));
                Toast.show('Login realizado com sucesso!', 'success');
                setTimeout(() => window.location.href = 'index.html', 1500);
            } else {
                Toast.show('E-mail ou senha incorretos.', 'error');
            }
        });

        // Cadastro form
        document.getElementById('cadastroForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const nome = document.getElementById('cadastroNome').value;
            const sobrenome = document.getElementById('cadastroSobrenome').value;
            const email = document.getElementById('cadastroEmail').value;
            const telefone = document.getElementById('cadastroTelefone').value;
            const senha = document.getElementById('cadastroSenha').value;
            const confirmarSenha = document.getElementById('cadastroConfirmarSenha').value;

            if (senha !== confirmarSenha) {
                Toast.show('As senhas não coincidem.', 'error');
                return;
            }

            if (senha.length < 6) {
                Toast.show('A senha deve ter pelo menos 6 caracteres.', 'error');
                return;
            }

            // Simular cadastro (em produção, conectar com backend)
            const users = JSON.parse(localStorage.getItem('reparasmart_users') || '[]');
            
            if (users.find(u => u.email === email)) {
                Toast.show('Este e-mail já está cadastrado.', 'error');
                return;
            }

            const newUser = {
                id: Date.now().toString(36),
                nome,
                sobrenome,
                email,
                telefone,
                senha,
                createdAt: new Date().toISOString()
            };

            users.push(newUser);
            localStorage.setItem('reparasmart_users', JSON.stringify(users));
            
            Toast.show('Conta criada com sucesso!', 'success');
            setTimeout(() => document.querySelector('[data-tab="login"]')?.click(), 1500);
        });
    },

    bindPasswordToggle() {
        document.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', () => {
                const input = btn.parentElement.querySelector('input');
                if (input.type === 'password') {
                    input.type = 'text';
                    btn.textContent = '🙈';
                } else {
                    input.type = 'password';
                    btn.textContent = '👁️';
                }
            });
        });
    },

    bindPhoneMask() {
        document.getElementById('cadastroTelefone')?.addEventListener('input', (e) => {
            let v = e.target.value.replace(/\D/g, '');
            if (v.length <= 11) {
                v = v.replace(/^(\d{2})(\d)/g, '($1) $2');
                v = v.replace(/(\d{5})(\d)/, '$1-$2');
            }
            e.target.value = v;
        });
    }
};

// Adicionar ao DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    AuthPage.init();
});
