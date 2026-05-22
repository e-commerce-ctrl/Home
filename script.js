// ================= INICIALIZAÇÃO ================= 
document.documentElement.classList.add('js');

// ================= OBSERVADOR DE SCROLL (Animações) ================= 
const initScrollAnimations = () => {
    const elements = document.querySelectorAll('.animate, .stagger-item, .reveal, .scroll-trigger, .card-animate');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    elements.forEach(el => observer.observe(el));
};

// ================= AUTO-STAGGER DETECTION ================= 
const initAutoStagger = () => {

    const containers = [
        '.blog',
        '.hero-features',
        '.produto-cards',
        '.quality-cards',
        '.artes-carousel-track',
        '.fade-sequence'
    ];
    
    containers.forEach(selector => {

        const container = document.querySelector(selector);

        if (!container) return;
        
        // CORREÇÃO AQUI
        const children = Array.from(container.children);

        if (children.length < 2) return;
        
        children.forEach((child, index) => {

            if (child.classList.contains('animate')) return;

            if (child.classList.contains('stagger-item')) return;
            
            child.classList.add('stagger-item');

            child.style.transitionDelay = `${Math.min(index * 80, 800)}ms`;
        });
    });
};

// ================= PARALLAX SCROLL EFFECT ================= 
const initParallax = () => {
    const parallaxElements = document.querySelectorAll('.parallax');
    if (parallaxElements.length === 0) return;
    
    let ticking = false;
    
    const updateParallax = () => {
        const scrollY = window.scrollY;
        
        parallaxElements.forEach(el => {
            const speed = parseFloat(el.dataset.parallaxSpeed) || 0.1;
            const rect = el.getBoundingClientRect();
            const elementTop = rect.top + scrollY;
            const offset = (scrollY - elementTop) * speed;
            
            el.style.transform = `translate3d(0, ${offset}px, 0)`;
        });
        
        ticking = false;
    };
    
    const onScroll = () => {
        if (!ticking) {
            requestAnimationFrame(updateParallax);
            ticking = true;
        }
    };
    
    window.addEventListener('scroll', onScroll, { passive: true });
};

// ================= THROTTLE UTILITY ================= 
const throttle = (func, limit) => {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

// ================= SCROLL-DRIVEN ANIMATIONS (Otimizado) ================= 
const initScrollDrivenAnimations = () => {
    // Detectar automaticamente todas as sections principais da página
    const mainSections = document.querySelectorAll('section');
    
    if (mainSections.length === 0) return;
    
    // Aplicar classes CSS automaticamente às sections
    mainSections.forEach((section) => {
        if (!section.classList.contains('scroll-section')) {
            section.classList.add('scroll-section');
            section.classList.add('scroll-animate-target');
        }
    });
    
    let lastScrollY = 0;
    
    // Função otimizada - usa IntersectionObserver
    const updateSections = throttle(() => {
        const scrollY = window.scrollY;
        const viewportHeight = window.innerHeight;
        const direction = scrollY > lastScrollY ? 'down' : 'up';
        
        mainSections.forEach((section) => {
            // Usar style.transform em vez de getBoundingClientRect para performance
            const rect = section.getBoundingClientRect();
            const sectionTop = rect.top;
            const sectionBottom = rect.bottom;
            const sectionHeight = rect.height;
            
            // Verificar se a section está visível na viewport
            const isVisible = sectionTop < viewportHeight * 0.8 && sectionBottom > viewportHeight * 0.2;
            
            // Verificar se a section está no topo da viewport (foco)
            const isAtTop = sectionTop >= -sectionHeight * 0.2 && sectionTop < viewportHeight * 0.5;
            
            // Verificar se a section já passou completamente
            const isPassed = sectionBottom < viewportHeight * 0.3 && direction === 'down';
            
            if (isAtTop || isVisible) {
                section.classList.add('scroll-active');
                section.classList.remove('scroll-exited');
            } else if (isPassed) {
                section.classList.remove('scroll-active');
                section.classList.add('scroll-exited');
            } else {
                section.classList.remove('scroll-active');
                section.classList.remove('scroll-exited');
            }
        });
        
        lastScrollY = scrollY;
    }, 50); // Throttle de 50ms
    
    // Adicionar listener de scroll com passive true
    window.addEventListener('scroll', updateSections, { passive: true });
    
    // Cleanup function
    return () => {
        window.removeEventListener('scroll', updateSections);
    };
};

// ================= HEADER HIDE AO ROLAR (Otimizado) ================= 
const initHeaderHide = () => {
    let lastScroll = 0;
    const header = document.getElementById('header');
    
    if (!header) return;

    // Função throttle para header hide
    const handleScroll = throttle(() => {
        const currentScroll = window.pageYOffset;

        if (currentScroll > lastScroll && currentScroll > 100) {
            header.classList.add('hide');
        } else {
            header.classList.remove('hide');
        }

        lastScroll = currentScroll;
    }, 50);

    window.addEventListener('scroll', handleScroll, { passive: true });
};

// ================= MENU TOGGLE (Mobile) ================= 
const toggleMenu = () => {
    const menu = document.getElementById('menu');
    if (menu) {
        menu.classList.toggle('active');
    }
};

// ================= DROPDOWN TOGGLE (Click) ================= 
const toggleDropdown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const dropdown = e.currentTarget?.closest('.dropdown');
    if (!dropdown) return;

    const isOpen = dropdown.classList.contains('active');
    
    // Fecha outros dropdowns
    document.querySelectorAll('.dropdown.active').forEach(d => {
        d.classList.remove('active');
    });

    // Abre o atual se não estava aberto
    if (!isOpen) {
        dropdown.classList.add('active');
    }
};

// ================= FECHAR DROPDOWN AO CLICAR FORA ================= 
const initDropdownClose = () => {
    document.addEventListener('click', (e) => {
        // Se o clique NÃO foi dentro de um dropdown, fechar todos
        const dropdown = e.target.closest('.dropdown');
        if (!dropdown) {
            document.querySelectorAll('.dropdown.active').forEach(d => {
                d.classList.remove('active');
            });
        }
    });
};

// ================= FECHAR MENU AO CLICAR EM LINK ================= 
const initMenuClose = () => {
    document.querySelectorAll('.menu a').forEach(link => {
        if (!link.classList.contains('btn-produtos')) {
            link.addEventListener('click', () => {
                const menu = document.getElementById('menu');
                if (menu) {
                    menu.classList.remove('active');
                }
            });
        }
    });
};

// ================= WHATSAPP FLUTUANTE ================= 
const initWhatsApp = () => {

    const bubble = document.getElementById('chatBubble');
    const badge = document.getElementById('badge');
    const whatsappBtn = document.getElementById('whatsappBtn');

    if (!bubble || !badge || !whatsappBtn) return;

    // STEP 1 → botão sobe
    setTimeout(() => {
        whatsappBtn.classList.add('show');
        whatsappBtn.classList.add('glow');
    }, 500);

    // STEP 2 → aparece balão digitando
    setTimeout(() => {
        bubble.classList.add('show');
    }, 1500);

    // STEP 3 → some balão
    setTimeout(() => {
        bubble.classList.remove('show');
    }, 4500);

    // STEP 4 → aparece badge vermelha
    setTimeout(() => {
        badge.classList.add('show');
    }, 5000);
};

// ================= CARROSSEL PROJETOS ================= 
const initProjetosCarousel = () => {
    const carousel = document.querySelector('.carousel-projetos');
    const track = document.querySelector('.track-projetos');
    const items = document.querySelectorAll('.carousel-projetos .item');
    const nextBtn = document.querySelector('.next-projetos');
    const prevBtn = document.querySelector('.prev-projetos');

    if (!carousel || !track || items.length === 0) return;

    let index = Math.floor(items.length / 2);
    const gap = 16;

    const updateCarousel = () => {
        const carouselStyles = window.getComputedStyle(carousel);
        const paddingLeft = parseFloat(carouselStyles.paddingLeft) || 0;
        const paddingRight = parseFloat(carouselStyles.paddingRight) || 0;
        const itemWidth = items[0].offsetWidth;
        const stepWidth = itemWidth + gap;
        const containerWidth = carousel.clientWidth - paddingLeft - paddingRight;
        const activeCenter = index * stepWidth + itemWidth / 2;
        const translateX = containerWidth / 2 - activeCenter;

        track.style.transform = `translateX(${translateX}px)`;
        
        items.forEach(item => item.classList.remove('active'));
        items[index]?.classList.add('active');
    };

    nextBtn?.addEventListener('click', () => {
        if (index < items.length - 1) {
            index++;
            updateCarousel();
        }
    });

    prevBtn?.addEventListener('click', () => {
        if (index > 0) {
            index--;
            updateCarousel();
        }
    });

    window.addEventListener('resize', updateCarousel);
    updateCarousel();
};

// ================= CARROSSEL CATÁLOGO ================= 
const initCatalogCarousel = () => {
    const windowEl = document.querySelector('.catalogo-window');
    const track = document.querySelector('.catalogo-track');
    const panels = document.querySelectorAll('.catalogo-panel');
    const nextBtn = document.querySelector('.catalogo-nav-right');
    const prevBtn = document.querySelector('.catalogo-nav-left');

    if (!windowEl || !track || panels.length === 0) return;

    let currentIndex = 0;
    const gap = 24;

    const updateCarousel = () => {
        const panelWidth = windowEl.offsetWidth;
        track.style.transform = `translateX(-${currentIndex * (panelWidth + gap)}px)`;
        
        if (prevBtn) prevBtn.disabled = currentIndex === 0;
        if (nextBtn) nextBtn.disabled = currentIndex === panels.length - 1;
    };

    nextBtn?.addEventListener('click', () => {
        if (currentIndex < panels.length - 1) {
            currentIndex++;
            updateCarousel();
        }
    });

    prevBtn?.addEventListener('click', () => {
        if (currentIndex > 0) {
            currentIndex--;
            updateCarousel();
        }
    });

    window.addEventListener('resize', updateCarousel);
    updateCarousel();
};

// ================= CAROUSEL ARTES (14 imagens) ================= 
const initArtesCarousel = () => {
    const container = document.querySelector('.artes-carousel-container');
    const track = document.querySelector('.artes-carousel-track');
    const prevBtn = document.querySelector('.artes-carousel-nav.prev');
    const nextBtn = document.querySelector('.artes-carousel-nav.next');
    const dotsContainer = document.querySelector('.artes-carousel-dots');
    const cards = document.querySelectorAll('.artes-carousel-track .card');

    if (!container || !track || cards.length === 0) return;

    const itemsPerSection = 6; // 3 colunas × 2 linhas
    const totalSections = Math.ceil(cards.length / itemsPerSection);
    let currentSection = 0;

    // Agrupar cards em seções
    const sections = [];
    for (let i = 0; i < cards.length; i += itemsPerSection) {
        const sectionCards = Array.from(cards).slice(i, i + itemsPerSection);
        sections.push(sectionCards);
    }

    // Ocultar todas as seções exceto a primeira
    sections.forEach((sectionCards, sectionIndex) => {
        sectionCards.forEach(card => {
            card.style.display = sectionIndex === 0 ? 'block' : 'none';
        });
    });

    // Criar dots
    for (let i = 0; i < totalSections; i++) {
        const dot = document.createElement('div');
        dot.className = 'dot' + (i === 0 ? ' active' : '');
        dot.addEventListener('click', () => goToSection(i));
        dotsContainer?.appendChild(dot);
    }

    const updateCarousel = () => {
        // Mostrar/ocultar cards conforme seção atual
        sections.forEach((sectionCards, sectionIndex) => {
            sectionCards.forEach(card => {
                card.style.display = sectionIndex === currentSection ? 'block' : 'none';
            });
        });

        // Atualizar dots
        document.querySelectorAll('.artes-carousel-dots .dot').forEach((dot, index) => {
            dot.classList.toggle('active', index === currentSection);
        });

        // Atualizar botões
        if (prevBtn) prevBtn.disabled = currentSection === 0;
        if (nextBtn) nextBtn.disabled = currentSection === totalSections - 1;
    };

    const goToSection = (section) => {
        if (section >= 0 && section < totalSections) {
            currentSection = section;
            updateCarousel();
        }
    };

    prevBtn?.addEventListener('click', () => {
        if (currentSection > 0) {
            currentSection--;
            updateCarousel();
        }
    });

    nextBtn?.addEventListener('click', () => {
        if (currentSection < totalSections - 1) {
            currentSection++;
            updateCarousel();
        }
    });

    // Função global para navegar o carousel (mantida para compatibilidade)
    window.moveCarousel = (direction) => {
        if (direction === 'next' && currentSection < totalSections - 1) {
            currentSection++;
            updateCarousel();
        } else if (direction === 'prev' && currentSection > 0) {
            currentSection--;
            updateCarousel();
        }
    };

    // Inicializar
    updateCarousel();
};

// ================= FORMULÁRIO ATACADO ================= 
const initFormAtacado = () => {
    const form = document.getElementById('formAtacado');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nome = document.getElementById('nome')?.value || '';
        const email = document.getElementById('email')?.value || '';
        const celular = document.getElementById('celular')?.value || '';
        const produto = document.getElementById('produto')?.value || '';
        const quantidade = document.getElementById('quantidade')?.value || '';
        const descricao = document.getElementById('descricao')?.value || '';

        const mensagem = `Receba Cotação!
Nome: ${nome}
Email: ${email}
Celular: ${celular}
Produto: ${produto}
Quantidade: ${quantidade}
Descrição: ${descricao}`;

        const url = `https://wa.me/5511919359249?text=${encodeURIComponent(mensagem)}`;
        window.open(url, '_blank');
    });
};

// ================= SMOOTH SCROLL ================= 
const initSmoothScroll = () => {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const target = anchor.getAttribute('href');

            if (!target || target === '#' || target.length < 2) return;

            const element = document.querySelector(target);
            if (!element) return;

            e.preventDefault();
            element.scrollIntoView({ behavior: 'smooth' });
        });
    });
};

// ================= INICIALIZAR TUDO ================= 
const init = () => {
    initScrollAnimations()
    initAutoStagger();
    initParallax();
    initScrollDrivenAnimations();
    initHeaderHide();
    initMenuClose();
    initDropdownClose();
    initWhatsApp();
    initProjetosCarousel();
    initCatalogCarousel();
    initArtesCarousel();
    initFormAtacado();
    initSmoothScroll();
};

// ================= EXECUTAR QUANDO DOM ESTIVER PRONTO ================= 
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ================= EXPOR FUNÇÕES GLOBALMENTE ================= 
window.toggleMenu = toggleMenu;
window.toggleDropdown = toggleDropdown;
window.initWhatsApp = initWhatsApp;

console.log("JS carregou");