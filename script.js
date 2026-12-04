// ============================================================
// Theme Management (Default: Dark Mode)
// ============================================================
(function initThemeToggle() {
    const STORAGE_KEY = 'plezique-theme';
    const root = document.documentElement;

    function applyTheme(theme) {
        const normalized = theme === 'light' ? 'light' : 'dark';
        root.setAttribute('data-theme', normalized);
        try {
            localStorage.setItem(STORAGE_KEY, normalized);
        } catch (e) {
            // Ignore storage restrictions
        }

        const labelEl = document.querySelector('.theme-toggle-label');
        if (labelEl) {
            labelEl.textContent = normalized === 'dark' ? 'Dark mode' : 'Light mode';
        }
    }

    const initialTheme = root.getAttribute('data-theme') || 'dark';
    applyTheme(initialTheme);

    let transitionTimer = null;

    function toggleTheme(e) {
        const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const nextTheme = current === 'dark' ? 'light' : 'dark';

        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            root.classList.add('theme-transitioning');
            clearTimeout(transitionTimer);
            transitionTimer = setTimeout(() => {
                root.classList.remove('theme-transitioning');
            }, 520);

            const ripple = document.createElement('div');
            ripple.className = 'theme-transition-ripple';
            if (e && e.currentTarget) {
                const rect = e.currentTarget.getBoundingClientRect();
                ripple.style.setProperty('--ripple-x', `${rect.left + rect.width / 2}px`);
                ripple.style.setProperty('--ripple-y', `${rect.top + rect.height / 2}px`);
            }
            ripple.style.setProperty(
                '--ripple-color',
                nextTheme === 'light' ? 'rgba(255, 255, 255, 0.42)' : 'rgba(106, 161, 124, 0.28)'
            );
            document.body.appendChild(ripple);
            ripple.addEventListener('animationend', () => ripple.remove());
        }

        applyTheme(nextTheme);
    }

    document.addEventListener('DOMContentLoaded', function () {
        applyTheme(root.getAttribute('data-theme') || 'dark');
        const desktopBtn = document.getElementById('themeToggleDesktop');
        const mobileBtn = document.getElementById('themeToggleMobile');
        if (desktopBtn) desktopBtn.addEventListener('click', toggleTheme);
        if (mobileBtn) mobileBtn.addEventListener('click', toggleTheme);
    });
})();

// ============================================================
// Sidebar Navigation (Collapsible, Live Time & Mobile Drawer)
// ============================================================
(function initSidebar() {
    const SIDEBAR_STORAGE_KEY = 'plezique-sidebar-collapsed';
    const root = document.documentElement;
    const sidebar = document.getElementById('sidebarNav');
    const collapseBtn = document.getElementById('sidebarCollapseBtn');
    const mobileToggleBtn = document.getElementById('mobileSidebarToggle');
    const backdrop = document.getElementById('sidebarBackdrop');

    function syncCollapseButtonState(collapsed) {
        if (!collapseBtn) return;
        collapseBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        collapseBtn.setAttribute('title', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
        collapseBtn.setAttribute('aria-label', collapsed ? 'Expand navigation sidebar' : 'Collapse navigation sidebar');
    }

    syncCollapseButtonState(root.classList.contains('sidebar-is-collapsed'));

    if (collapseBtn) {
        collapseBtn.addEventListener('click', function () {
            const isCollapsed = root.classList.toggle('sidebar-is-collapsed');
            syncCollapseButtonState(isCollapsed);
            try {
                localStorage.setItem(SIDEBAR_STORAGE_KEY, isCollapsed ? 'true' : 'false');
            } catch (e) {
                // Ignore storage restrictions
            }
        });
    }

    function openMobileSidebar() {
        if (!sidebar) return;
        sidebar.classList.add('mobile-open');
        if (backdrop) backdrop.classList.add('active');
        if (mobileToggleBtn) mobileToggleBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeMobileSidebar() {
        if (!sidebar) return;
        sidebar.classList.remove('mobile-open');
        if (backdrop) backdrop.classList.remove('active');
        if (mobileToggleBtn) mobileToggleBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    if (mobileToggleBtn) {
        mobileToggleBtn.addEventListener('click', function () {
            if (sidebar && sidebar.classList.contains('mobile-open')) {
                closeMobileSidebar();
            } else {
                openMobileSidebar();
            }
        });
    }

    if (backdrop) {
        backdrop.addEventListener('click', closeMobileSidebar);
    }

    if (sidebar) {
        sidebar.querySelectorAll('a.sidebar-link').forEach(link => {
            link.addEventListener('click', function () {
                if (window.innerWidth < 992) {
                    closeMobileSidebar();
                }
            });
        });
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && sidebar && sidebar.classList.contains('mobile-open')) {
            closeMobileSidebar();
        }
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth >= 992 && sidebar && sidebar.classList.contains('mobile-open')) {
            closeMobileSidebar();
        }
    });

    // Live Philippines Time (Asia/Manila)
    const timeValueEl = document.querySelector('#sidebarLocalTime .sidebar-time-value');
    function updateManilaTime() {
        if (!timeValueEl) return;
        try {
            const now = new Date();
            const formatted = new Intl.DateTimeFormat('en-US', {
                timeZone: 'Asia/Manila',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            }).format(now);
            timeValueEl.textContent = formatted;
        } catch (e) {
            timeValueEl.textContent = 'PH Time';
        }
    }
    updateManilaTime();
    setInterval(updateManilaTime, 15000);
})();

// ============================================================
// Smooth Scrolling for Navigation Links
// ============================================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            const headerOffset = window.innerWidth >= 992 ? 20 : 84;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ============================================================
// Scroll Progress Bar & Active Sidebar Section Highlight
// ============================================================
const scrollProgressBar = document.getElementById('scrollProgressBar');
const pageSections = document.querySelectorAll('section[id]');
const sidebarNavLinks = document.querySelectorAll('.sidebar-nav a.sidebar-link[href^="#"]');

function handleScrollEffects() {
    const scrollY = window.scrollY;

    // Progress bar
    if (scrollProgressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
        scrollProgressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }

    // Active sidebar nav link
    if (pageSections.length > 0 && sidebarNavLinks.length > 0) {
        let current = '';
        const scrollPosition = window.pageYOffset + 180;

        pageSections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        // If scrolled near the very bottom, highlight Contact
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
            const lastSection = pageSections[pageSections.length - 1];
            if (lastSection) current = lastSection.getAttribute('id');
        }

        sidebarNavLinks.forEach(link => {
            link.classList.remove('active');
            if (current && link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }
}

window.addEventListener('scroll', handleScrollEffects, { passive: true });
handleScrollEffects();

// ============================================================
// Hero Interactive Network Topology Canvas
// ============================================================
(function initNetworkCanvas() {
    const canvas = document.getElementById('networkCanvas');
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let nodes = [];
    const mouse = { x: null, y: null, radius: 165 };

    function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = rect.width;
        height = rect.height;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const targetCount = Math.max(24, Math.min(60, Math.floor((width * height) / 22000)));
        nodes = [];
        for (let i = 0; i < targetCount; i++) {
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.55,
                vy: (Math.random() - 0.5) * 0.55,
                radius: Math.random() * 2 + 1.5,
                isAmber: i % 7 === 0
            });
        }
    }

    canvas.parentElement.addEventListener('mousemove', function (e) {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    canvas.parentElement.addEventListener('mouseleave', function () {
        mouse.x = null;
        mouse.y = null;
    });

    function animate() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            n.x += n.vx;
            n.y += n.vy;

            if (n.x < 0 || n.x > width) n.vx *= -1;
            if (n.y < 0 || n.y > height) n.vy *= -1;

            // Connect nearby nodes
            for (let j = i + 1; j < nodes.length; j++) {
                const m = nodes[j];
                const dx = n.x - m.x;
                const dy = n.y - m.y;
                const dist = Math.hypot(dx, dy);
                if (dist < 145) {
                    const alpha = (1 - dist / 145) * 0.35;
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(106, 161, 124, ${alpha})`;
                    ctx.lineWidth = 1;
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(m.x, m.y);
                    ctx.stroke();
                }
            }

            // Connect to cursor
            if (mouse.x !== null && mouse.y !== null) {
                const dx = n.x - mouse.x;
                const dy = n.y - mouse.y;
                const dist = Math.hypot(dx, dy);
                if (dist < mouse.radius) {
                    const alpha = (1 - dist / mouse.radius) * 0.65;
                    ctx.beginPath();
                    ctx.strokeStyle = n.isAmber
                        ? `rgba(235, 150, 30, ${alpha})`
                        : `rgba(142, 224, 169, ${alpha})`;
                    ctx.lineWidth = 1.2;
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }

            // Draw node
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
            ctx.fillStyle = n.isAmber ? 'rgba(235, 150, 30, 0.85)' : 'rgba(130, 214, 158, 0.85)';
            ctx.fill();
        }

        requestAnimationFrame(animate);
    }

    resize();
    window.addEventListener('resize', resize);
    animate();
})();

// ============================================================
// Cursor Spotlight Effect on Cards
// ============================================================
document.querySelectorAll('.spotlight-card').forEach(card => {
    card.addEventListener('mousemove', function (e) {
        const rect = this.getBoundingClientRect();
        this.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        this.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
});

// ============================================================
// IntersectionObserver Animations
// ============================================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
};

// About Section Reveal
const aboutSection = document.querySelector('.about-section');
if (aboutSection) {
    const aboutObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const image = entry.target.querySelector('.id-card-container');
                const content = entry.target.querySelector('.about-content');

                if (image) {
                    setTimeout(() => {
                        image.style.opacity = '1';
                        image.style.transform = 'translateY(0)';
                    }, 150);
                }
                if (content) {
                    setTimeout(() => {
                        content.style.opacity = '1';
                        content.style.transform = 'translateY(0)';
                    }, 300);
                }
                aboutObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    aboutObserver.observe(aboutSection);
}

// ID Card Flip Functionality
const idCard = document.getElementById('idCard');
if (idCard) {
    idCard.addEventListener('click', function () {
        this.classList.toggle('flipped');
    });
}

// Skills Section Reveal (Software icons)
const skillsSection = document.querySelector('.skills-section');
if (skillsSection) {
    const skillsObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const icons = entry.target.querySelectorAll('.software-icon-item');
                icons.forEach((icon, index) => {
                    setTimeout(() => {
                        icon.style.opacity = '1';
                        icon.style.transform = 'translateY(0)';
                    }, index * 80);
                });
                skillsObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    skillsObserver.observe(skillsSection);
}

// Services / Capabilities Section Reveal
const servicesSection = document.querySelector('.services-section');
if (servicesSection) {
    const servicesObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const serviceCards = entry.target.querySelectorAll('.service-card');
                serviceCards.forEach((card, index) => {
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, index * 100);
                });
                servicesObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    servicesObserver.observe(servicesSection);
}

// IT Projects Section Reveal
const itProjectsSection = document.querySelector('.it-projects-section');
if (itProjectsSection) {
    const itObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const cards = entry.target.querySelectorAll('.it-project-card');
                cards.forEach((card, index) => {
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, index * 90);
                });
                itObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    itObserver.observe(itProjectsSection);
}

// Certificates & Seminars Section Reveal
const certificatesSection = document.querySelector('.certificates-section');
if (certificatesSection) {
    const certObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const certCards = entry.target.querySelectorAll('.cert-card');
                certCards.forEach((card, index) => {
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, Math.min(index, 8) * 65);
                });
                certObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    certObserver.observe(certificatesSection);
}

// Graphic Design Portfolio Section Reveal
const portfolioSection = document.querySelector('.portfolio-section');
if (portfolioSection) {
    const portfolioObserver = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const portfolioItems = entry.target.querySelectorAll('.portfolio-item');
                portfolioItems.forEach((item, index) => {
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                    }, index * 80);
                });
                portfolioObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    portfolioObserver.observe(portfolioSection);
}

// ============================================================
// Dual Filtering: IT Projects & Graphic Design Archive
// ============================================================
const itFilterButtons = document.querySelectorAll('.it-filter-btn');
const itProjectCards = document.querySelectorAll('.it-project-card');

itFilterButtons.forEach(button => {
    button.addEventListener('click', function () {
        itFilterButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');

        const filterValue = this.getAttribute('data-it-filter');
        itProjectCards.forEach(card => {
            const cat = card.getAttribute('data-it-category');
            if (filterValue === 'all' || cat === filterValue) {
                card.style.display = 'flex';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 40);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(16px)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 260);
            }
        });
    });
});

const certFilterButtons = document.querySelectorAll('.cert-filter-btn');
const certCards = document.querySelectorAll('.cert-card');

certFilterButtons.forEach(button => {
    button.addEventListener('click', function () {
        certFilterButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');

        const filterValue = this.getAttribute('data-cert-filter');
        certCards.forEach(card => {
            const certCategory = card.getAttribute('data-cert-category');
            if (filterValue === 'all' || certCategory === filterValue) {
                card.style.display = 'flex';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 40);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'translateY(16px)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 260);
            }
        });
    });
});

const designFilterButtons = document.querySelectorAll('.design-filter-btn');
const portfolioItems = document.querySelectorAll('.portfolio-item');

designFilterButtons.forEach(button => {
    button.addEventListener('click', function () {
        designFilterButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');

        const filterValue = this.getAttribute('data-filter');
        portfolioItems.forEach(item => {
            const itemCategory = item.getAttribute('data-category');
            if (filterValue === 'all' || itemCategory === filterValue) {
                item.style.display = 'block';
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'translateY(0)';
                }, 40);
            } else {
                item.style.opacity = '0';
                item.style.transform = 'translateY(18px)';
                setTimeout(() => {
                    item.style.display = 'none';
                }, 260);
            }
        });
    });
});

// ============================================================
// Gallery Lightbox Functionality (Certificates & Project Screenshots)
// ============================================================
(function () {
    const lightbox = document.getElementById('galleryLightbox');
    if (!lightbox) return;

    const mainImage = document.getElementById('galleryMainImage');
    const thumbnailsContainer = document.getElementById('galleryThumbnails');
    const prevBtn = document.getElementById('galleryPrev');
    const nextBtn = document.getElementById('galleryNext');
    const closeBtn = document.getElementById('galleryClose');
    const zoomBtn = document.getElementById('galleryZoom');
    const fullscreenBtn = document.getElementById('galleryFullscreen');

    let currentIndex = 0;
    let images = [];
    let pageImages = [];

    function renderThumbnails(list) {
        thumbnailsContainer.innerHTML = '';
        list.forEach((thumb, index) => {
            const thumbnail = document.createElement('img');
            thumbnail.src = thumb;
            thumbnail.className = 'gallery-lightbox-thumbnail';
            thumbnail.dataset.index = index;
            thumbnail.addEventListener('click', () => goToImage(index));
            thumbnailsContainer.appendChild(thumbnail);
        });
    }

    function openGalleryWithList(list, index) {
        if (!list || list.length === 0) return;
        images = list;
        renderThumbnails(images);
        currentIndex = Math.max(0, Math.min(index, images.length - 1));
        updateGallery();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    window.openPleziqueGallery = openGalleryWithList;

    function initGallery() {
        const galleryItems = document.querySelectorAll('.work-gallery-item img, .cert-preview img');
        if (galleryItems.length === 0) return;

        pageImages = Array.from(galleryItems).map(img => img.src);

        galleryItems.forEach((img, index) => {
            const galleryItem = img.parentElement;
            galleryItem.style.cursor = 'pointer';
            galleryItem.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                openGalleryWithList(pageImages, index);
            });

            const certCard = img.closest('.cert-card');
            if (certCard) {
                const viewBtn = certCard.querySelector('.cert-view-btn');
                if (viewBtn) {
                    viewBtn.addEventListener('click', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        openGalleryWithList(pageImages, index);
                    });
                }
            }
        });
    }

    function closeGallery() {
        lightbox.classList.remove('active');
        const itModal = document.getElementById('itProjectModal');
        if (!itModal || !itModal.classList.contains('active')) {
            document.body.style.overflow = '';
        }
    }

    function updateGallery() {
        if (images.length === 0) return;

        mainImage.src = images[currentIndex];
        mainImage.style.transform = 'scale(1)';

        const thumbnails = thumbnailsContainer.querySelectorAll('.gallery-lightbox-thumbnail');
        thumbnails.forEach((thumb, index) => {
            if (index === currentIndex) {
                thumb.classList.add('active');
                thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            } else {
                thumb.classList.remove('active');
            }
        });
    }

    function goToImage(index) {
        if (images.length === 0) return;
        if (index < 0) index = images.length - 1;
        if (index >= images.length) index = 0;
        currentIndex = index;
        updateGallery();
    }

    function nextImage() {
        goToImage(currentIndex + 1);
    }

    function prevImage() {
        goToImage(currentIndex - 1);
    }

    if (prevBtn) prevBtn.addEventListener('click', prevImage);
    if (nextBtn) nextBtn.addEventListener('click', nextImage);
    if (closeBtn) closeBtn.addEventListener('click', closeGallery);

    document.addEventListener('keydown', function (e) {
        if (!lightbox.classList.contains('active')) return;

        switch (e.key) {
            case 'Escape':
                closeGallery();
                break;
            case 'ArrowLeft':
                prevImage();
                break;
            case 'ArrowRight':
                nextImage();
                break;
        }
    });

    lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) {
            closeGallery();
        }
    });

    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', function () {
            if (!document.fullscreenElement) {
                mainImage.requestFullscreen().catch(() => {});
            } else {
                document.exitFullscreen();
            }
        });
    }

    if (zoomBtn) {
        zoomBtn.addEventListener('click', function () {
            mainImage.style.transform = mainImage.style.transform === 'scale(2)' ? 'scale(1)' : 'scale(2)';
            mainImage.style.transition = 'transform 0.3s ease';
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initGallery);
    } else {
        initGallery();
    }
})();

// ============================================================
// IT & Tech Projects Modal Viewer
// ============================================================
(function initITProjectModal() {
    const modal = document.getElementById('itProjectModal');
    if (!modal) return;

    const categoryEl = document.getElementById('itModalCategory');
    const titleEl = document.getElementById('itModalTitle');
    const descEl = document.getElementById('itModalDescription');
    const metadataEl = document.getElementById('itModalMetadata');
    const showcaseEl = document.getElementById('itModalShowcase');
    const heroImgEl = document.getElementById('itModalHeroImage');
    const sectionsEl = document.getElementById('itModalSections');
    const footerLinksEl = document.getElementById('itModalFooterLinks');
    const modalBodyEl = document.getElementById('itModalBody');
    const counterEl = document.getElementById('itModalCounter');
    const prevProjectBtn = document.getElementById('itModalPrevProject');
    const nextProjectBtn = document.getElementById('itModalNextProject');
    const closeBtn = document.getElementById('itModalClose');

    const IT_PROJECTS_ORDER = [
        'cisco-labs',
        'cybersafe',
        'pos-system',
        'inventory-oop',
        'pawfect-match',
        'escape-the-lab'
    ];

    const IT_PROJECTS_DATA = {
        'cisco-labs': {
            category: 'Networking Highlight • Networking 1 & 2',
            title: 'Cisco Lab Activities',
            description: 'A collection of Cisco Packet Tracer lab activities completed while studying Networking 1 and Networking 2. Every activity was a problem to break down, troubleshoot, and solve step by step—becoming the grounding point of my networking journey.',
            metadata: [
                { label: 'Subjects', value: 'Networking 1 & Networking 2' },
                { label: 'Simulator', value: 'Cisco Packet Tracer' },
                { label: 'Focus', value: 'Routing, Switching & Troubleshooting' }
            ],
            heroImage: {
                src: 'images/IT-PROJECTS/cisco-labs/cisco-vlan-dhcp.png',
                alt: 'Cisco Packet Tracer VLAN and DHCP Lab Topology'
            },
            sections: [
                {
                    heading: 'Why These Labs Matter',
                    paragraphs: [
                        'Working through these Cisco Packet Tracer labs pushed me to think critically instead of just following step-by-step instructions. Whenever packets failed to reach another subnet or VLAN hosts couldn\'t pull an IP address, I had to trace interfaces, verify trunk modes, inspect routing tables, and test connectivity systematically. These hands-on labs sparked my interest in computer networking and remain a strong foundation as I plan to pursue the field further in the future.'
                    ]
                },
                {
                    heading: 'Key Topologies & Skills Practiced',
                    list: [
                        { icon: 'fas fa-route', html: '<strong>Static Routing &amp; Multi-Router Addressing:</strong> Configuring point-to-point serial links (<code>/30</code>) and LAN subnets across multiple 2811 routers and ISP links to achieve end-to-end reachability.' },
                        { icon: 'fas fa-code-branch', html: '<strong>VLANs, Native VLAN Trunking &amp; DHCP Services:</strong> Segmenting networks (e.g., VLAN 10 ICTO, VLAN 20 ADMIN, VLAN 30 FACULTY) with native VLAN 99 trunks and dedicated DHCP servers per VLAN.' },
                        { icon: 'fas fa-layer-group', html: '<strong>Inter-VLAN Routing (Legacy &amp; Multi-Layer Switch):</strong> Implementing both router-interface inter-VLAN routing and Layer 3 switch SVI routing (<code>int vlan</code> + <code>ip routing</code>).' },
                        { icon: 'fas fa-link', html: '<strong>EtherChannel &amp; Redundant Switching:</strong> Bundling switch uplinks using LACP and PAgP port-channels alongside redundant multi-switch topologies.' },
                        { icon: 'fas fa-server', html: '<strong>Network Services Integration:</strong> Connecting and verifying Email, DNS/Web, FTP, and DHCP server nodes across segmented enterprise-style topologies.' }
                    ]
                },
                {
                    heading: 'Technologies & Protocols',
                    tags: [
                        'Cisco Packet Tracer',
                        'Cisco IOS CLI',
                        'IPv4 Subnetting (/24, /30)',
                        'Static Routing',
                        'VLANs & 802.1Q Trunking',
                        'Inter-VLAN Routing & SVIs',
                        'EtherChannel (LACP / PAgP)',
                        'DHCP, DNS, FTP & Email'
                    ]
                },
                {
                    id: 'screenshots',
                    heading: 'Topology Screenshots',
                    gallery: [
                        { src: 'images/IT-PROJECTS/cisco-labs/cisco-vlan-dhcp.png', alt: 'VLAN Segmentation, Native VLAN 99 Trunking & DHCP Servers' },
                        { src: 'images/IT-PROJECTS/cisco-labs/cisco-intervlan-routing.jpg', alt: 'Inter-VLAN Routing: Legacy vs Multi-Layer Switch CLI' },
                        { src: 'images/IT-PROJECTS/cisco-labs/cisco-static-routing.png', alt: 'Multi-Router Static Routing & ISP WAN Topology' },
                        { src: 'images/IT-PROJECTS/cisco-labs/cisco-enterprise-wan.png', alt: 'Enterprise Multi-Subnet WAN & Redundant Switch Ring' },
                        { src: 'images/IT-PROJECTS/cisco-labs/cisco-etherchannel-servers.png', alt: 'EtherChannel LACP/PAgP & Email/DNS/Web/FTP Servers' }
                    ]
                }
            ],
            githubUrl: 'https://github.com/plezique/CISCO-LAB-ACTIVITIES',
            githubLabel: 'View Repository on GitHub'
        },
        'cybersafe': {
            category: 'Cybersecurity & Web App • IT122',
            title: 'CyberSafe Learn',
            description: 'A responsive, educational cybersecurity awareness website built with HTML5, CSS3, JavaScript, and Bootstrap 5—designed for students and everyday internet users to learn practical online safety skills through interactive modules, quizzes, and client-side security tools.',
            metadata: [
                { label: 'Course / Subject', value: 'IT122 — Cybersecurity' },
                { label: 'Hosting', value: 'GitHub Pages (Static Site)' },
                { label: 'Focus', value: 'Security Awareness & Frontend' }
            ],
            heroImage: {
                src: 'images/IT-PROJECTS/cybersafe/cybersafe-hero.jpg',
                alt: 'CyberSafe Learn Hero Screen'
            },
            sections: [
                {
                    heading: 'Project Overview',
                    paragraphs: [
                        'CyberSafe Learn was created for IT122 to make essential cybersecurity practices approachable and engaging for students and everyday internet users. Combining structured educational content with hands-on browser tools—like a phishing identification quiz and a client-side password strength checker that keeps all input strictly in the browser—the platform promotes safer digital habits across passwords, Wi-Fi networks, malware defense, and social engineering awareness.'
                    ]
                },
                {
                    heading: 'Key Features',
                    list: [
                        { icon: 'fas fa-check-circle', html: '<strong>8 Learning Modules:</strong> Covers passwords, phishing, malware, Wi-Fi safety, and core online protection practices.' },
                        { icon: 'fas fa-check-circle', html: '<strong>Interactive Quizzes:</strong> Phishing identification quiz and scored security awareness quiz for active testing.' },
                        { icon: 'fas fa-check-circle', html: '<strong>Password Strength Checker:</strong> Purely client-side tool evaluating password strength with zero data sent to any server.' },
                        { icon: 'fas fa-check-circle', html: '<strong>Tip of the Day &amp; Cheat Sheet:</strong> Randomly selected featured tips plus a printable, PDF-friendly Quick Tips Cheat Sheet by category.' },
                        { icon: 'fas fa-check-circle', html: '<strong>Resources, Glossary &amp; Theme Toggle:</strong> Curated security tools, term definitions, and a Dark / Light theme toggle saved in the browser.' }
                    ]
                },
                {
                    heading: 'Technologies Used',
                    list: [
                        { icon: 'fas fa-code', html: '<strong>HTML5:</strong> Page structure and semantic markup.' },
                        { icon: 'fas fa-paint-brush', html: '<strong>CSS3:</strong> Custom dark/light theme styling.' },
                        { icon: 'fas fa-bolt', html: '<strong>JavaScript:</strong> Quizzes, password strength checker, and dynamic content.' },
                        { icon: 'fas fa-layer-group', html: '<strong>Bootstrap 5:</strong> Responsive grid and layout.' },
                        { icon: 'fas fa-cloud-upload-alt', html: '<strong>GitHub Pages:</strong> Static site hosting.' }
                    ],
                    tags: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap 5', 'GitHub Pages']
                },
                {
                    id: 'screenshots',
                    heading: 'Project Screenshots',
                    gallery: [
                        { src: 'images/IT-PROJECTS/cybersafe/cybersafe-hero.jpg', alt: 'CyberSafe Learn — Landing Hero' },
                        { src: 'images/IT-PROJECTS/cybersafe/cybersafe-modules.png', alt: 'CyberSafe Learn — 8 Learning Modules' },
                        { src: 'images/IT-PROJECTS/cybersafe/cybersafe-password-checker.png', alt: 'CyberSafe Learn — Password Strength Checker' },
                        { src: 'images/IT-PROJECTS/cybersafe/cybersafe-tools.png', alt: 'CyberSafe Learn — Recommended Security Tools' }
                    ]
                }
            ],
            githubUrl: 'https://github.com/plezique/IT122_Cybersecurity_Website',
            githubLabel: 'View Repository on GitHub'
        },
        'pos-system': {
            category: 'Web & Systems • Node.js / Express',
            title: 'POS System & Predictive Sales Analytics',
            description: 'A full-stack Point-of-Sale and inventory management web application built with Node.js, Express, Bootstrap 5, and JSON file persistence—featuring stock-validated checkout, printable digital receipts, date-filtered sales history, and trend-based next-week demand forecasting.',
            metadata: [
                { label: 'Backend', value: 'Node.js & Express' },
                { label: 'Storage', valueHtml: 'JSON (<code>products.json</code>, <code>sales.json</code>)' },
                { label: 'Highlight', value: 'Predictive Restock Logic' }
            ],
            heroImage: {
                src: 'images/IT-PROJECTS/pos/pos-checkout.jpg',
                alt: 'POS System Checkout Interface'
            },
            sections: [
                {
                    heading: 'Core Features',
                    list: [
                        { icon: 'fas fa-check-circle', html: '<strong>Product Management:</strong> Add, edit, and delete products with searchable inventory tables and low-stock / out-of-stock alert badges.' },
                        { icon: 'fas fa-check-circle', html: '<strong>POS / Checkout:</strong> Select products, adjust quantities with automatic subtotal/total calculation, block purchases when stock is insufficient, and record transactions with timestamps.' },
                        { icon: 'fas fa-check-circle', html: '<strong>Digital &amp; Printable Receipt:</strong> Displays store name, transaction ID, date/time, itemized breakdown, and total with native print support via <code>window.print()</code>.' },
                        { icon: 'fas fa-check-circle', html: '<strong>Sales History &amp; Reports:</strong> View past transactions, filter by date range, monitor total revenue, and inspect daily sales summaries and top-selling products.' },
                        { icon: 'fas fa-check-circle', html: '<strong>Demand Predictions:</strong> Estimates next-week product demand and calculates recommended restock quantities on the Predictions and Reports dashboards.' }
                    ]
                },
                {
                    heading: 'How the Predictive Sales Logic Works',
                    paragraphHtml: 'Implemented in <code>controllers/reportController.js</code> via <code>predictDemand()</code>, the forecasting engine analyzes historical daily unit sales per product. It computes the overall average daily sales, splits the history into an older half and a recent half to measure trend direction (<code>recent_avg - older_avg</code>), applies a damped trend adjustment (e.g., 0.5 weight) so spikes stay realistic, and scales the daily rate across 7 days:',
                    list: [
                        { icon: 'fas fa-chart-line', html: '<strong>Weekly Forecast:</strong> <code>predicted_demand_next_week = round((avg_per_day + trend_adjustment) * 7)</code>' },
                        { icon: 'fas fa-boxes-stacked', html: '<strong>Recommended Restock:</strong> <code>max(0, predicted_demand - current_stock)</code> to show exact reorder quantities needed to cover projected demand.' }
                    ]
                },
                {
                    heading: 'Tech Stack',
                    list: [
                        { icon: 'fas fa-laptop-code', html: '<strong>Frontend:</strong> HTML5, CSS3, JavaScript, and Bootstrap 5 for responsive layout and UI components.' },
                        { icon: 'fas fa-server', html: '<strong>Backend:</strong> Node.js with Express routing and controller architecture.' },
                        { icon: 'fas fa-database', html: '<strong>Data Persistence:</strong> Structured JSON storage (<code>data/products.json</code> and <code>data/sales.json</code>).' }
                    ],
                    tags: ['Node.js', 'Express', 'JavaScript', 'Bootstrap 5', 'HTML5 & CSS3', 'JSON Storage']
                },
                {
                    id: 'screenshots',
                    heading: 'Project Screenshots',
                    gallery: [
                        { src: 'images/IT-PROJECTS/pos/pos-checkout.jpg', alt: 'POS / Checkout Screen' },
                        { src: 'images/IT-PROJECTS/pos/pos-products.jpg', alt: 'Product Management & Stock Alerts' },
                        { src: 'images/IT-PROJECTS/pos/pos-sales-history.jpg', alt: 'Sales History & Date Filtering' },
                        { src: 'images/IT-PROJECTS/pos/pos-reports.jpg', alt: 'Reports Dashboard & Daily Sales Chart' },
                        { src: 'images/IT-PROJECTS/pos/pos-predictions.jpg', alt: 'Prediction Dashboard & Restock Recommendations' }
                    ]
                }
            ],
            githubUrl: 'https://github.com/plezique/POS-System',
            githubLabel: 'View Repository on GitHub'
        },
        'inventory-oop': {
            category: 'OOP Systems Lab • Midterm Laboratory',
            title: 'Inventory Management System (OOP)',
            description: 'A console-based Inventory Management System built for our Midterm Laboratory applying core Object-Oriented Programming principles—featuring modular entity classes, encapsulation, input validation, stock threshold warnings, timestamped transaction logs, and inventory value reporting.',
            metadata: [
                { label: 'Project Type', value: 'Midterm Laboratory (CLI)' },
                { label: 'Architecture', value: 'Object-Oriented Programming' },
                { label: 'Resilience', valueHtml: 'Validation &amp; <code>try / catch</code>' }
            ],
            heroImage: {
                src: 'images/IT-PROJECTS/inventory-oop/inventory-menu.png',
                alt: 'Inventory Management System CLI Main Menu'
            },
            sections: [
                {
                    heading: 'System Features',
                    list: [
                        { icon: 'fas fa-check-circle', html: '<strong>Categories:</strong> Add and view product categories to keep inventory structured.' },
                        { icon: 'fas fa-check-circle', html: '<strong>Suppliers:</strong> Add and view suppliers with phone number and email format validation checks.' },
                        { icon: 'fas fa-check-circle', html: '<strong>Products:</strong> Full CRUD workflow—add, view, search, update, and delete products.' },
                        { icon: 'fas fa-check-circle', html: '<strong>Stock Control:</strong> Restock and deduct stock quantities with automatic low-stock warnings compared against thresholds.' },
                        { icon: 'fas fa-check-circle', html: '<strong>History &amp; Reports:</strong> Logs actions with timestamp and active user, plus generates low-stock alerts and total inventory value reports.' },
                        { icon: 'fas fa-check-circle', html: '<strong>CLI Navigation:</strong> Supports typing <code>B</code> at any prompt to cancel and return cleanly to the main menu.' }
                    ]
                },
                {
                    heading: 'Object-Oriented Programming Design',
                    paragraphs: [
                        'This project focuses on clean software design using foundational OOP concepts so every domain entity manages its own state and behavior safely without exposing sensitive fields:'
                    ],
                    list: [
                        { icon: 'fas fa-cubes', html: '<strong>Dedicated Domain Classes:</strong> Separate classes for <code>Product</code>, <code>Category</code>, <code>Supplier</code>, <code>User</code>, and <code>Transaction</code>.' },
                        { icon: 'fas fa-wrench', html: '<strong>Constructors &amp; Properties:</strong> Clean object initialization through constructors and controlled access via properties instead of raw public fields.' },
                        { icon: 'fas fa-lock', html: '<strong>Encapsulation:</strong> Private fields protect internal state—for example, keeping entity IDs read-only / non-editable from outside.' },
                        { icon: 'fas fa-gears', html: '<strong>Behavioral Methods &amp; Error Handling:</strong> Domain methods handle low-stock checks and total value computations, wrapped in <code>try / catch</code> blocks so invalid inputs or runtime issues never crash the application.' }
                    ]
                },
                {
                    heading: 'Concepts Applied',
                    tags: [
                        'Object-Oriented Programming',
                        'Classes & Constructors',
                        'Properties & Encapsulation',
                        'Input Validation',
                        'try / catch Exception Handling',
                        'Console / CLI Interface'
                    ]
                },
                {
                    id: 'screenshots',
                    heading: 'CLI Screenshots',
                    gallery: [
                        { src: 'images/IT-PROJECTS/inventory-oop/inventory-menu.png', alt: 'Inventory System Main Menu' },
                        { src: 'images/IT-PROJECTS/inventory-oop/inventory-supplier.png', alt: 'Add Supplier Prompt with Back Navigation' }
                    ]
                }
            ],
            githubUrl: 'https://github.com/plezique/Relos-Inventory-Management-System',
            githubLabel: 'View Repository on GitHub'
        },
        'pawfect-match': {
            category: 'Full-Stack Web App • Node.js / MongoDB',
            title: 'Pawfect Match',
            description: 'A full-stack web-based platform designed to help pet owners find suitable mates, playmates, or companions for their pets—featuring Visitor browsing, Pet Owner matchmaking dashboards, Admin moderation & analytics, RESTful APIs, JWT authentication, and automated Jest/Supertest testing.',
            metadata: [
                { label: 'Architecture', value: 'REST API + EJS + MongoDB' },
                { label: 'Security', value: 'JWT, bcryptjs & Protected Routes' },
                { label: 'Deployment', value: 'GitHub Pages + Render API' }
            ],
            heroImage: {
                src: 'images/IT-PROJECTS/pawfect-match/pawfect-hero.jpg',
                alt: 'Pawfect Match Landing Page'
            },
            sections: [
                {
                    heading: 'Platform Features by Role',
                    list: [
                        { icon: 'fas fa-user', html: '<strong>Visitor Experience:</strong> Home page overview, public Browse Pets directory (without registration), About Us, Contact/Feedback form, and secure Login/Register.' },
                        { icon: 'fas fa-paw', html: '<strong>Pet Owner Dashboard:</strong> Create &amp; manage pet profiles with photo uploads and breed/age/trait tracking, browse potential matches, send/receive match requests, view match history, manage favorites, and update account info.' },
                        { icon: 'fas fa-shield-halved', html: '<strong>Admin Moderation &amp; Analytics:</strong> System metrics &amp; user/pet analytics, match success tracking, user account moderation (view, block/unblock), pet profile approval/rejection, and complaint management.' },
                        { icon: 'fas fa-lock', html: '<strong>Security &amp; Data Management:</strong> Protected routes and endpoints, JWT authentication, <code>bcryptjs</code> password hashing, data validation/sanitization, secure file upload handling, and session management.' }
                    ]
                },
                {
                    heading: 'Technologies Used',
                    list: [
                        { icon: 'fas fa-laptop-code', html: '<strong>Frontend:</strong> HTML5, CSS3, JavaScript, EJS Templates, Bootstrap 5, Responsive Design.' },
                        { icon: 'fas fa-server', html: '<strong>Backend:</strong> Node.js, Express.js, RESTful API Architecture, MongoDB with Mongoose, JWT Authentication, <code>bcryptjs</code>.' },
                        { icon: 'fas fa-vial', html: '<strong>Development &amp; Testing:</strong> Jest (Unit Testing), Supertest (API Testing), Nodemon, and <code>dotenv</code>.' },
                        { icon: 'fas fa-cloud', html: '<strong>Deployment:</strong> GitHub (Version Control), GitHub Pages (Frontend), and Render (Backend API).' }
                    ],
                    tags: [
                        'Node.js',
                        'Express.js',
                        'MongoDB & Mongoose',
                        'EJS',
                        'Bootstrap 5',
                        'JWT & bcryptjs',
                        'Jest & Supertest',
                        'Render & GitHub Pages'
                    ]
                },
                {
                    id: 'screenshots',
                    heading: 'Project Screenshots',
                    gallery: [
                        { src: 'images/IT-PROJECTS/pawfect-match/pawfect-hero.jpg', alt: 'Pawfect Match — Home Page' },
                        { src: 'images/IT-PROJECTS/pawfect-match/pawfect-browse.jpg', alt: 'Pawfect Match — Browse & Filter Pets' }
                    ]
                }
            ],
            githubUrl: 'https://github.com/strawberrycha/PawfectMatch-FullStackWebApp',
            githubLabel: 'View Repository on GitHub'
        },
        'escape-the-lab': {
            category: 'Undergraduate Capstone • Android Educational Game',
            title: 'Escape the Lab',
            description: 'An Android-based hidden-object educational game for General Chemistry built as my undergraduate capstone at Bicol University Polangui with my co-researcher—putting STEM students into an offline virtual laboratory to explore, study, and solve their way out of each module.',
            metadata: [
                { label: 'Institution & Partner', value: 'Bicol University Polangui • Marcial O. Rañola Memorial School' },
                { label: 'Methodology', value: 'Rapid Application Development (RAD)' },
                { label: 'ISO/IEC 25010:2023 Rating', value: '4.83 Weighted Mean (Strongly Agree)' }
            ],
            heroImage: {
                src: 'images/IT-PROJECTS/capstone/Screenshot 2026-10-20 222114.png',
                alt: 'Escape the Lab — Title Screen'
            },
            sections: [
                {
                    heading: 'Project Overview',
                    paragraphHtmlList: [
                        'Many STEM students in rural and underfunded schools have little or no access to a working chemistry laboratory, so Escape the Lab brings them into a virtual one. Players search cluttered laboratory scenes for hidden objects, read a collectible in-game notebook, pass a chemistry quiz, and enter an element-symbol door code to escape each room. The game covers three core General Chemistry topics: <strong>Matter and Its Properties</strong>, <strong>Measurements</strong>, and <strong>Atoms, Molecules, and Ions</strong>. It runs fully offline once installed and is designed to supplement classroom instruction.',
                        'Built using <strong>Rapid Application Development (RAD)</strong> in collaboration with the General Chemistry teacher at <strong>Marcial O. Rañola Memorial School</strong>, the application was evaluated by <strong>20 Senior High School faculty</strong> against <strong>ISO/IEC 25010:2023</strong> for Functional Suitability and Interaction Capability—earning an overall weighted mean of <strong>4.83</strong>, interpreted as <strong>Strongly Agree</strong>.'
                    ]
                },
                {
                    heading: 'Key Features',
                    list: [
                        { icon: 'fas fa-magnifying-glass', html: '<strong>Hidden Object Scenes:</strong> Cluttered laboratory scenes where players locate chemistry-related items from an on-screen list, complete with a hint button, score counter, and timer.' },
                        { icon: 'fas fa-flask', html: '<strong>Laboratory Exploration:</strong> Explorable lab rooms featuring interactable hotspots, an inventory system for collected items, and a locked exit door in each room.' },
                        { icon: 'fas fa-book-open', html: '<strong>In-Game Notebook:</strong> A chapter-based collectible notebook containing story text and learning guidance for each topic, with page-turning controls and a magnifier for closer reading.' },
                        { icon: 'fas fa-desktop', html: '<strong>Computer Quiz &amp; Door Code:</strong> A multiple-choice chemistry quiz that must be passed to unlock the door code—entered via element-symbol buttons to open the next room.' },
                        { icon: 'fas fa-trophy', html: '<strong>Progress &amp; Replayability:</strong> Six save slots, a first-time tutorial, a leaderboard tracking scores and completion times, and a completion summary showing rank, escape time, and final score.' },
                        { icon: 'fas fa-mobile-screen', html: '<strong>Offline &amp; Accessible:</strong> Runs without internet on Android 8.0 (Oreo) and up, with independently adjustable music, sound effects, and ambience controls.' }
                    ]
                },
                {
                    heading: 'Technologies Used',
                    list: [
                        { icon: 'fas fa-gamepad', html: '<strong>Engine &amp; Language:</strong> Unity (2D) and C#' },
                        { icon: 'fas fa-code', html: '<strong>Code Editors:</strong> Visual Studio Code and Cursor' },
                        { icon: 'fas fa-palette', html: '<strong>Graphics &amp; Art:</strong> Hand-drawn laboratory backgrounds, UI elements, and apparatus art crafted in Krita' },
                        { icon: 'fab fa-android', html: '<strong>Target Platform:</strong> Android 8.0 (Oreo) or higher (100% offline capable)' }
                    ],
                    tags: [
                        'Unity (2D)',
                        'C#',
                        'Krita',
                        'Android 8.0+',
                        'Visual Studio Code',
                        'Cursor',
                        'RAD Methodology',
                        'ISO/IEC 25010:2023'
                    ]
                },
                {
                    id: 'screenshots',
                    heading: 'Game Screenshots',
                    gallery: [
                        { src: 'images/IT-PROJECTS/capstone/Screenshot 2026-10-20 222114.png', alt: 'Escape the Lab — Main Title Menu' },
                        { src: 'images/IT-PROJECTS/capstone/Screenshot 2026-10-20 222220.png', alt: 'Virtual Chemistry Lab Room Exploration' },
                        { src: 'images/IT-PROJECTS/capstone/Screenshot 2026-10-20 222240.png', alt: 'Hidden Object Laboratory Scene & Hint Tool' },
                        { src: 'images/IT-PROJECTS/capstone/Screenshot 2026-10-20 223200.png', alt: 'In-Game Collectible Notebook & Magnifier' },
                        { src: 'images/IT-PROJECTS/capstone/Screenshot 2026-10-20 222346.png', alt: 'Computer Chemistry Quiz Terminal' }
                    ]
                }
            ],
            footerNote: 'Offline Android Capstone Build • Bicol University Polangui'
        }
    };

    const DESIGN_PROJECTS_ORDER = [
        'bu-polangui-csc',
        'smarthart-book-cover',
        'trial-advertisements',
        'book-illustrations',
        'bu-merchandise',
        'bu-org-shirt',
        'brand-on-sale-shirt',
        'smarthart-logo',
        'digital-art'
    ];

    const DESIGN_PROJECTS_DATA = {
        'bu-polangui-csc': {
            category: 'Graphic Design',
            title: 'Bicol University Polangui - College Student Council',
            description: 'Publication materials for Bicol University Polangui - College Student Council.',
            metadata: [
                { label: 'Client', value: 'Bicol University Polangui' },
                { label: 'Timeline', value: 'August 2023 - May 2024' },
                { label: 'Role', value: 'Co-Leader of Creatives Committee' }
            ],
            heroImage: {
                src: 'images/bu-csc.png',
                alt: 'BU Polangui - CSC'
            },
            sections: [
                {
                    heading: 'Project Overview',
                    paragraphs: [
                        'I applied for the Bicol University Polangui - College Student Council for the Creatives Committee as a freshman in 2023, marking an important step in my creative career. This role allowed me to demonstrate my ability to translate conceptual ideas into compelling publication materials that were utilized across the organization\'s platforms. Through creating various graphic design assets, I developed stronger technical skills and gained exposure to new facets of digital art, significantly contributing to my growth as both an artist and a designer.'
                    ]
                },
                {
                    heading: 'Tools Used & Gallery',
                    tags: ['Krita', 'Adobe Photoshop', 'Canva'],
                    gallery: [
                        { src: 'images/BU-CSC/gd1.png', alt: 'BU Polangui - CSC Work' },
                        { src: 'images/BU-CSC/gd2.png', alt: 'BU Polangui - CSC Work 2' },
                        { src: 'images/BU-CSC/gd3.png', alt: 'BU Polangui - CSC Work 3' },
                        { src: 'images/BU-CSC/gd4.png', alt: 'BU Polangui - CSC Work 4' },
                        { src: 'images/BU-CSC/gd9.png', alt: 'BU Polangui - CSC Work 5' },
                        { src: 'images/BU-CSC/gd7.png', alt: 'BU Polangui - CSC Work 6' },
                        { src: 'images/BU-CSC/gd8.png', alt: 'BU Polangui - CSC Work 7' },
                        { src: 'images/BU-CSC/gd5.png', alt: 'BU Polangui - CSC Work 8' }
                    ]
                }
            ],
            footerNote: 'Graphic Design Archive • University Publication Materials',
            footerIcon: 'fas fa-palette'
        },
        'smarthart-book-cover': {
            category: 'Graphic Design',
            title: 'SmartHart Solutions LLC Book Cover',
            description: 'Professional book cover design for SmartHart Solutions LLC.',
            metadata: [
                { label: 'Client', value: 'Andrew Hartweg' },
                { label: 'Timeline', value: 'July 2025' },
                { label: 'Role', value: 'Book Cover Designer' }
            ],
            heroImage: {
                src: 'images/smarthart-bookcover.png',
                alt: 'SmartHart Solutions LLC Book Cover'
            },
            sections: [
                {
                    heading: 'Project Overview',
                    paragraphs: [
                        'This project was commissioned for Andrew Hartweg\'s book entitled "Automate To Dominate". The design concept was developed based on the book\'s content and materials provided by the client, ensuring that the visual representation accurately reflected the themes and messaging within the publication. Through close collaboration and careful attention to the client\'s vision, I delivered a cover that effectively communicates the book\'s essence while maintaining strong visual appeal.'
                    ]
                },
                {
                    heading: 'Tools Used & Gallery',
                    tags: ['Adobe Illustrator', 'Adobe Photoshop', 'Krita'],
                    gallery: [
                        { src: 'images/BOOK COVER/1.png', alt: 'SmartHart Solutions LLC Book Cover Work' },
                        { src: 'images/BOOK COVER/2.png', alt: 'SmartHart Solutions LLC Book Cover Work 2' },
                        { src: 'images/BOOK COVER/3.png', alt: 'SmartHart Solutions LLC Book Cover Work 3' }
                    ]
                }
            ],
            footerNote: 'Graphic Design Archive • Commissioned Book Cover',
            footerIcon: 'fas fa-palette'
        },
        'trial-advertisements': {
            category: 'Graphic Design',
            title: 'Advertisements',
            description: 'Creative advertisement designs for various campaigns and clients.',
            metadata: [
                { label: 'Client', value: 'Various Clients' },
                { label: 'Timeline', value: '2025' },
                { label: 'Role', value: 'Advertisement Designer' }
            ],
            heroImage: {
                src: 'images/advertisements.png',
                alt: 'Advertisements'
            },
            sections: [
                {
                    heading: 'Project Overview',
                    paragraphs: [
                        'This collection features various trial advertisement designs created for different campaigns and clients. Each design was crafted to effectively communicate the intended message while capturing audience attention. The advertisements demonstrate versatility in style and approach, showcasing the ability to adapt design solutions to different brand needs and target audiences.'
                    ]
                },
                {
                    heading: 'Tools Used & Gallery',
                    tags: ['Adobe Illustrator', 'Adobe Photoshop', 'Figma'],
                    gallery: [
                        { src: 'images/ADS/ad1.png', alt: 'Advertisements Work' },
                        { src: 'images/ADS/ad2.png', alt: 'Advertisements Work 2' },
                        { src: 'images/ADS/ad3.png', alt: 'Advertisements Work 3' },
                        { src: 'images/ADS/ad4.png', alt: 'Advertisements Work 4' },
                        { src: 'images/ADS/ad5.png', alt: 'Advertisements Work 5' },
                        { src: 'images/ADS/ad6.png', alt: 'Advertisements Work 6' },
                        { src: 'images/ADS/ad7.png', alt: 'Advertisements Work 7' },
                        { src: 'images/ADS/ad8.png', alt: 'Advertisements Work 8' }
                    ]
                }
            ],
            footerNote: 'Graphic Design Archive • Campaign Creatives',
            footerIcon: 'fas fa-palette'
        },
        'book-illustrations': {
            category: 'Graphic Design',
            title: 'Book Illustrations',
            description: 'Custom book illustrations for SmartHart Solutions LLC.',
            metadata: [
                { label: 'Client', value: 'Andrew Hartweg' },
                { label: 'Timeline', value: 'July 2025' },
                { label: 'Role', value: 'Book Illustrator' }
            ],
            heroImage: {
                src: 'images/book-illustrations.png',
                alt: 'Book Illustrations'
            },
            sections: [
                {
                    heading: 'Project Overview',
                    paragraphs: [
                        'This project was also commissioned by the same client responsible for the book cover design. The client provided explicit guidance on which chapters to illustrate, requiring me to thoroughly analyze the content of each chapter to ensure accurate visual representation. Each illustration serves as a visual interpretation of its respective chapter, demanding careful attention to narrative details, themes, and key moments within the text to create meaningful and contextually appropriate artwork.'
                    ]
                },
                {
                    heading: 'Tools Used & Gallery',
                    tags: ['Adobe Illustrator', 'Adobe Photoshop', 'Figma', 'Krita'],
                    gallery: [
                        { src: 'images/BOOK ILLUSTRATIONS/1.png', alt: 'Book Illustrations Work' },
                        { src: 'images/BOOK ILLUSTRATIONS/2.png', alt: 'Book Illustrations Work 2' },
                        { src: 'images/BOOK ILLUSTRATIONS/3.png', alt: 'Book Illustrations Work 3' },
                        { src: 'images/BOOK ILLUSTRATIONS/4.png', alt: 'Book Illustrations Work 4' }
                    ]
                }
            ],
            footerNote: 'Graphic Design Archive • Chapter Illustrations',
            footerIcon: 'fas fa-palette'
        },
        'bu-merchandise': {
            category: 'Merch Design',
            title: 'Bicol University Merchandise',
            description: 'Merchandise design for Bicol University.',
            metadata: [
                { label: 'Client', value: 'Bicol University - University Student Council' },
                { label: 'Year', value: 'Sept 2024 - May 2025' },
                { label: 'Role', value: 'Merchandise Designer' }
            ],
            heroImage: {
                src: 'images/bu-merch.png',
                alt: 'Bicol University Merchandise'
            },
            sections: [
                {
                    heading: 'Project Overview',
                    paragraphs: [
                        'This project marked my first major undertaking as a graphic designer, representing a significant milestone in my career. The collection included a diverse range of merchandise items:'
                    ],
                    bulletList: [
                        'T-shirts',
                        'Stickers',
                        'Pins',
                        'Lanyards',
                        'Tote bags',
                        'Hoodies',
                        'Varsity jackets',
                        'Caps'
                    ],
                    trailingParagraph: 'This was the first time in my career that I created such a comprehensive array of different merchandise types, allowing me to explore and expand various aspects of my creative capabilities. The project provided invaluable experience in understanding the unique design considerations required for different product formats and materials, ultimately contributing to my growth and development as both an artist and a designer.'
                },
                {
                    heading: 'Tools Used & Gallery',
                    tags: ['Adobe Illustrator', 'Adobe Photoshop', 'Figma'],
                    gallery: [
                        { src: 'images/BU MERCH/1.png', alt: 'Bicol University Merchandise Work' },
                        { src: 'images/BU MERCH/2.png', alt: 'Bicol University Merchandise Work 2' },
                        { src: 'images/BU MERCH/3.png', alt: 'Bicol University Merchandise Work 3' },
                        { src: 'images/BU MERCH/4.png', alt: 'Bicol University Merchandise Work 4' },
                        { src: 'images/BU MERCH/5.png', alt: 'Bicol University Merchandise Work 5' },
                        { src: 'images/BU MERCH/6.png', alt: 'Bicol University Merchandise Work 6' },
                        { src: 'images/BU MERCH/7.png', alt: 'Bicol University Merchandise Work 7' },
                        { src: 'images/BU MERCH/8.png', alt: 'Bicol University Merchandise Work 8' }
                    ]
                }
            ],
            footerNote: 'Graphic Design Archive • University Merchandise Line',
            footerIcon: 'fas fa-shirt'
        },
        'bu-org-shirt': {
            category: 'Merch Design',
            title: 'Bicol University Organization Shirts',
            description: 'Polo shirt design for various Bicol University organizations.',
            metadata: [
                { label: 'Client', value: 'Bicol University Organizations' },
                { label: 'Year', value: 'March 2025' },
                { label: 'Role', value: 'Shirt Designer' }
            ],
            heroImage: {
                src: 'images/org-shirt.png',
                alt: 'BU organizations shirt'
            },
            sections: [
                {
                    heading: 'Project Overview',
                    paragraphs: [
                        'This project involved designing polo shirts for various organizations within Bicol University. Each design needed to represent the unique identity of the respective organization while maintaining a cohesive aesthetic that reflects the university\'s overall brand. The designs were created to be both functional and visually appealing, suitable for various events and activities.'
                    ]
                },
                {
                    heading: 'Tools Used & Gallery',
                    tags: ['Adobe Illustrator', 'Adobe Photoshop'],
                    gallery: [
                        { src: 'images/BU-ORG/org1.png', alt: 'BU organizations shirt Work' },
                        { src: 'images/BU-ORG/org2.png', alt: 'BU organizations shirt Work 2' },
                        { src: 'images/BU-ORG/org3.png', alt: 'BU organizations shirt Work 3' },
                        { src: 'images/BU-ORG/org4.png', alt: 'BU organizations shirt Work 4' },
                        { src: 'images/BU-ORG/org5.png', alt: 'BU organizations shirt Work 5' },
                        { src: 'images/BU-ORG/org6.png', alt: 'BU organizations shirt Work 6' }
                    ]
                }
            ],
            footerNote: 'Graphic Design Archive • Organization Apparel',
            footerIcon: 'fas fa-shirt'
        },
        'brand-on-sale-shirt': {
            category: 'Merch Design',
            title: 'Brand on Sale Shirt',
            description: 'T-shirt design for Brand on Sale.',
            metadata: [
                { label: 'Client', value: 'Brand on Sale' },
                { label: 'Timeline', value: 'Jan 2026 - Present' },
                { label: 'Role', value: 'T-shirt Designer' }
            ],
            heroImage: {
                src: 'images/brandonsale.png',
                alt: 'Brand on Sale Shirt'
            },
            sections: [
                {
                    heading: 'Project Overview',
                    paragraphs: [
                        'This project involves creating designs for numerous stores across Etsy and Amazon, requiring the production of high volumes of designs with multiple variations. The work demands efficient design workflows and the ability to adapt concepts across different formats and styles to meet the diverse needs of various online retailers. Each design variation must maintain quality and consistency while catering to different market segments and store aesthetics.'
                    ]
                },
                {
                    heading: 'Tools Used & Gallery',
                    tags: ['Krita', 'Adobe Photoshop'],
                    gallery: [
                        { src: 'images/SALE/sale1.png', alt: 'Brand on Sale Shirt Work' },
                        { src: 'images/SALE/sale2.png', alt: 'Brand on Sale Shirt Work 2' }
                    ]
                }
            ],
            footerNote: 'Graphic Design Archive • E-Commerce Apparel',
            footerIcon: 'fas fa-shirt'
        },
        'smarthart-logo': {
            category: 'Logo Design',
            title: 'SmartHart Solutions LLC Logo',
            description: 'Logo designs for SmartHart Solutions LLC.',
            metadata: [
                { label: 'Client', value: 'Andrew Hartweg' },
                { label: 'Year', value: 'July 2025' },
                { label: 'Role', value: 'Logo Designer' }
            ],
            heroImage: {
                src: 'images/smarthart-logo.png',
                alt: 'SmartHart Solutions LLC Logo'
            },
            sections: [
                {
                    heading: 'Project Overview',
                    paragraphs: [
                        'This project was commissioned by the same client responsible for the book cover and illustrations work. The designs represent proposed logos for SmartHart Solutions LLC, though they were ultimately not selected for use by the company. Despite not being implemented, this project served as a valuable entry point into logo design, introducing me to the principles and challenges of creating brand identities. The experience provided important foundational knowledge in understanding brand representation, visual identity systems, and the strategic thinking required in logo design.'
                    ]
                },
                {
                    heading: 'Tools Used & Gallery',
                    tags: ['Adobe Illustrator', 'Figma', 'Adobe Photoshop'],
                    gallery: [
                        { src: 'images/LOGO/1.png', alt: 'SmartHart Solutions LLC Logo Work' },
                        { src: 'images/LOGO/2.png', alt: 'SmartHart Solutions LLC Logo Work 2' },
                        { src: 'images/LOGO/3.png', alt: 'SmartHart Solutions LLC Logo Work 3' },
                        { src: 'images/LOGO/4.png', alt: 'SmartHart Solutions LLC Logo Work 4' },
                        { src: 'images/LOGO/5.png', alt: 'SmartHart Solutions LLC Logo Work 5' },
                        { src: 'images/LOGO/6.png', alt: 'SmartHart Solutions LLC Logo Work 6' }
                    ]
                }
            ],
            footerNote: 'Graphic Design Archive • Brand Identity Concepts',
            footerIcon: 'fas fa-pen-nib'
        },
        'digital-art': {
            category: 'Digital Arts',
            title: 'Digital Art',
            description: 'Expressive digital artwork showcasing creative vision and technical skill.',
            metadata: [
                {
                    label: 'Personal Projects',
                    valueHtml: '<a href="https://www.instagram.com/plezique/" target="_blank" rel="noopener noreferrer">Plezique</a>'
                }
            ],
            heroImage: {
                src: 'images/digital-art.png',
                alt: 'Digital Art'
            },
            sections: [
                {
                    heading: 'Project Overview',
                    paragraphHtml: 'I began creating digital art at the age of 13, though I didn\'t fully commit to it until I was 16. Starting in 2020, I dedicated myself to these digital artworks, which have played a crucial role throughout my artistic journey. I started sharing my work on <a href="https://www.instagram.com/plezique/" target="_blank" rel="noopener noreferrer">my art account on Instagram</a>, where you can explore my collection of artworks and witness my development as an artist. The account serves as a visual diary of my creative evolution, showcasing both technical growth and the various themes and styles I\'ve explored over the years.'
                },
                {
                    heading: 'Tools Used & Gallery',
                    tags: ['Krita', 'Ibis Paint X'],
                    gallery: [
                        { src: 'images/DIGITAL ARTS/port1.jpg', alt: 'Digital Art Work' },
                        { src: 'images/DIGITAL ARTS/port2.png', alt: 'Digital Art Work 2' },
                        { src: 'images/DIGITAL ARTS/port3.jpg', alt: 'Digital Art Work 3' },
                        { src: 'images/DIGITAL ARTS/port4.jpg', alt: 'Digital Art Work 4' },
                        { src: 'images/DIGITAL ARTS/port5.png', alt: 'Digital Art Work 5' },
                        { src: 'images/DIGITAL ARTS/port6.jpg', alt: 'Digital Art Work 6' }
                    ]
                }
            ],
            footerLink: {
                url: 'https://www.instagram.com/plezique/',
                icon: 'fab fa-instagram',
                label: 'View @plezique on Instagram'
            }
        }
    };

    const MODAL_COLLECTIONS = {
        it: { order: IT_PROJECTS_ORDER, data: IT_PROJECTS_DATA },
        design: { order: DESIGN_PROJECTS_ORDER, data: DESIGN_PROJECTS_DATA }
    };

    let activeCollectionKey = 'it';
    let activeProjectId = null;
    let lastTriggerEl = null;

    function renderProjectModal(collectionKey, projectId) {
        const collection = MODAL_COLLECTIONS[collectionKey];
        if (!collection) return;
        const project = collection.data[projectId];
        if (!project) return;

        activeCollectionKey = collectionKey;
        activeProjectId = projectId;
        const idx = collection.order.indexOf(projectId);
        if (counterEl && idx !== -1) {
            counterEl.textContent = `${idx + 1} / ${collection.order.length}`;
        }

        categoryEl.textContent = project.category;
        titleEl.textContent = project.title;
        descEl.textContent = project.description;

        metadataEl.innerHTML = '';
        if (project.metadata.length === 1) {
            metadataEl.setAttribute('data-cols', '1');
        } else if (project.metadata.length === 2) {
            metadataEl.setAttribute('data-cols', '2');
        } else {
            metadataEl.removeAttribute('data-cols');
        }

        project.metadata.forEach(item => {
            const metaItem = document.createElement('div');
            metaItem.className = 'metadata-item';
            const label = document.createElement('span');
            label.className = 'metadata-label';
            label.textContent = item.label;
            const value = document.createElement('span');
            value.className = 'metadata-value';
            if (item.valueHtml) {
                value.innerHTML = item.valueHtml;
            } else {
                value.textContent = item.value;
            }
            metaItem.appendChild(label);
            metaItem.appendChild(value);
            metadataEl.appendChild(metaItem);
        });

        // Collect all project images so clicking hero or gallery images opens the lightbox with project screenshots/artwork
        const gallerySection = project.sections.find(sec => Array.isArray(sec.gallery) && sec.gallery.length > 0);
        const projectGallerySources = gallerySection
            ? gallerySection.gallery.map(img => img.src)
            : [project.heroImage.src];

        heroImgEl.src = project.heroImage.src;
        heroImgEl.alt = project.heroImage.alt;
        showcaseEl.onclick = function () {
            if (typeof window.openPleziqueGallery === 'function') {
                const startIdx = Math.max(0, projectGallerySources.indexOf(project.heroImage.src));
                window.openPleziqueGallery(projectGallerySources, startIdx);
            }
        };

        sectionsEl.innerHTML = '';
        project.sections.forEach(section => {
            const secEl = document.createElement('div');
            secEl.className = 'detail-section';
            if (section.id) {
                secEl.id = `itModalSection-${section.id}`;
            }

            const heading = document.createElement('h3');
            heading.className = 'detail-heading';
            heading.textContent = section.heading;
            secEl.appendChild(heading);

            if (Array.isArray(section.paragraphs)) {
                section.paragraphs.forEach(text => {
                    const p = document.createElement('p');
                    p.className = 'detail-text';
                    p.textContent = text;
                    secEl.appendChild(p);
                });
            }

            if (section.paragraphHtml) {
                const p = document.createElement('p');
                p.className = 'detail-text';
                p.innerHTML = section.paragraphHtml;
                secEl.appendChild(p);
            }

            if (Array.isArray(section.paragraphHtmlList)) {
                section.paragraphHtmlList.forEach((html, pIdx) => {
                    const p = document.createElement('p');
                    p.className = pIdx > 0 ? 'detail-text mt-3' : 'detail-text';
                    p.innerHTML = html;
                    secEl.appendChild(p);
                });
            }

            if (Array.isArray(section.bulletList)) {
                const ul = document.createElement('ul');
                ul.className = 'it-modal-bullets';
                section.bulletList.forEach(text => {
                    const li = document.createElement('li');
                    li.textContent = text;
                    ul.appendChild(li);
                });
                secEl.appendChild(ul);
            }

            if (section.trailingParagraph) {
                const p = document.createElement('p');
                p.className = 'detail-text';
                p.textContent = section.trailingParagraph;
                secEl.appendChild(p);
            }

            if (Array.isArray(section.list)) {
                const ul = document.createElement('ul');
                const hasIntroParagraph = Boolean(section.paragraphs || section.paragraphHtml || section.paragraphHtmlList);
                ul.className = 'detail-list' + (hasIntroParagraph ? ' mt-3' : '');
                section.list.forEach(entry => {
                    const li = document.createElement('li');
                    const icon = document.createElement('i');
                    icon.className = entry.icon;
                    const span = document.createElement('span');
                    span.innerHTML = entry.html;
                    li.appendChild(icon);
                    li.appendChild(span);
                    ul.appendChild(li);
                });
                secEl.appendChild(ul);
            }

            if (Array.isArray(section.tags)) {
                const tagsWrap = document.createElement('div');
                tagsWrap.className = 'tools-list' + (section.list ? ' mt-4' : '');
                section.tags.forEach(tag => {
                    const span = document.createElement('span');
                    span.className = 'tool-tag';
                    span.textContent = tag;
                    tagsWrap.appendChild(span);
                });
                secEl.appendChild(tagsWrap);
            }

            if (Array.isArray(section.gallery)) {
                const galleryWrap = document.createElement('div');
                galleryWrap.className = 'work-gallery' + (section.tags ? ' mt-4' : '');
                section.gallery.forEach((imgData, gIdx) => {
                    const item = document.createElement('div');
                    item.className = 'work-gallery-item';
                    const img = document.createElement('img');
                    img.src = imgData.src;
                    img.alt = imgData.alt;
                    img.loading = 'lazy';
                    item.appendChild(img);
                    item.addEventListener('click', function () {
                        if (typeof window.openPleziqueGallery === 'function') {
                            window.openPleziqueGallery(projectGallerySources, gIdx);
                        }
                    });
                    galleryWrap.appendChild(item);
                });
                secEl.appendChild(galleryWrap);
            }

            sectionsEl.appendChild(secEl);
        });

        footerLinksEl.innerHTML = '';
        if (project.githubUrl) {
            const ghLink = document.createElement('a');
            ghLink.href = project.githubUrl;
            ghLink.target = '_blank';
            ghLink.rel = 'noopener noreferrer';
            ghLink.className = 'btn-primary-custom';
            ghLink.innerHTML = `<i class="fab fa-github me-2"></i>${project.githubLabel || 'View Repository on GitHub'}`;
            footerLinksEl.appendChild(ghLink);
        } else if (project.footerLink) {
            const linkEl = document.createElement('a');
            linkEl.href = project.footerLink.url;
            linkEl.target = '_blank';
            linkEl.rel = 'noopener noreferrer';
            linkEl.className = 'btn-primary-custom';
            linkEl.innerHTML = `<i class="${project.footerLink.icon} me-2"></i>${project.footerLink.label}`;
            footerLinksEl.appendChild(linkEl);
        } else if (project.footerNote) {
            const note = document.createElement('span');
            note.className = 'it-modal-footer-note';
            const iconClass = project.footerIcon || 'fas fa-gamepad';
            note.innerHTML = `<i class="${iconClass}"></i> ${project.footerNote}`;
            footerLinksEl.appendChild(note);
        }
    }

    function openProjectModal(collectionKey, projectId, options) {
        const collection = MODAL_COLLECTIONS[collectionKey];
        if (!collection || !collection.data[projectId]) return;
        lastTriggerEl = document.activeElement;
        renderProjectModal(collectionKey, projectId);
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';

        const scrollTarget = options && options.scrollTo
            ? document.getElementById(`itModalSection-${options.scrollTo}`)
            : null;

        if (modalBodyEl) {
            modalBodyEl.scrollTop = 0;
            if (scrollTarget) {
                requestAnimationFrame(() => {
                    scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            }
        }

        if (closeBtn) {
            setTimeout(() => closeBtn.focus({ preventScroll: true }), 40);
        }
    }

    function closeITModal() {
        if (!modal.classList.contains('active')) return;
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        const lightbox = document.getElementById('galleryLightbox');
        if (!lightbox || !lightbox.classList.contains('active')) {
            document.body.style.overflow = '';
        }
        if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
            lastTriggerEl.focus({ preventScroll: true });
        }
    }

    function stepProject(delta) {
        if (!activeProjectId) return;
        const collection = MODAL_COLLECTIONS[activeCollectionKey];
        if (!collection) return;
        const idx = collection.order.indexOf(activeProjectId);
        if (idx === -1) return;
        const nextIdx = (idx + delta + collection.order.length) % collection.order.length;
        renderProjectModal(activeCollectionKey, collection.order[nextIdx]);
        if (modalBodyEl) {
            modalBodyEl.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    // Open from explicit IT modal buttons
    document.querySelectorAll('[data-it-open]').forEach(trigger => {
        trigger.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            const projectId = this.getAttribute('data-it-open');
            const scrollTo = this.getAttribute('data-it-scroll');
            openProjectModal('it', projectId, { scrollTo });
        });
    });

    // Open from Graphic Design Archive cards
    document.querySelectorAll('[data-design-open]').forEach(trigger => {
        trigger.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            const designId = this.getAttribute('data-design-open');
            openProjectModal('design', designId);
        });
    });

    // Open when clicking anywhere on an IT project card (except external links)
    document.querySelectorAll('.it-project-card[data-it-project]').forEach(card => {
        card.addEventListener('click', function (e) {
            if (e.target.closest('a[href]') || e.target.closest('button')) return;
            const projectId = this.getAttribute('data-it-project');
            openProjectModal('it', projectId);
        });
    });

    // Close triggers
    modal.querySelectorAll('[data-it-modal-close]').forEach(el => {
        el.addEventListener('click', closeITModal);
    });
    if (closeBtn) closeBtn.addEventListener('click', closeITModal);

    // Switch between projects inside modal
    if (prevProjectBtn) prevProjectBtn.addEventListener('click', () => stepProject(-1));
    if (nextProjectBtn) nextProjectBtn.addEventListener('click', () => stepProject(1));

    // Keyboard shortcuts when modal is open (and lightbox is closed)
    document.addEventListener('keydown', function (e) {
        if (!modal.classList.contains('active')) return;
        const lightbox = document.getElementById('galleryLightbox');
        if (lightbox && lightbox.classList.contains('active')) return;

        if (e.key === 'Escape') {
            closeITModal();
        } else if (e.key === 'ArrowLeft') {
            stepProject(-1);
        } else if (e.key === 'ArrowRight') {
            stepProject(1);
        }
    });
})();
