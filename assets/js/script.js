'use strict';

/**
 * Dr. Carlos Cezar Sousa de Lira — Neurocirurgião (CRM-CE 15597 | RQE 15534)
 * Navegação e medição de cliques autorizada pelo visitante.
 */

window.trackWhatsAppClick = function (link) {
  if (window.sitePrivacy && window.sitePrivacy.advertisingAllowed() && typeof window.gtag === 'function') {
    window.gtag('event', 'whatsapp_click', {
      send_to: 'AW-16897215230',
      link_location: link.closest('header') ? 'header' : link.closest('main') ? 'content' : 'floating'
    });
    // Esta ação do Google Ads mede contato iniciado, não consulta confirmada.
    window.gtag('event', 'conversion', {
      send_to: 'AW-16897215230/1qqXCK3QrqMaEP6VnPk-'
    });
  }
};

document.addEventListener('DOMContentLoaded', function () {
  const header = document.querySelector('.site-header');
  const mobileToggle = document.querySelector('[data-mobile-toggle]');
  const primaryNav = document.querySelector('[data-primary-nav]');
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

  // 1. Estado de rolagem do cabeçalho fixo
  const updateHeaderState = function () {
    if (!header) return;
    if (window.scrollY > 12) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  // 2. Menu mobile acessível (WCAG 2.2 AA)
  const closeMobileMenu = function () {
    if (!mobileToggle || !primaryNav) return;
    primaryNav.classList.remove('is-open');
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileToggle.setAttribute('aria-label', 'Abrir menu de navegação');
  };

  const openMobileMenu = function () {
    if (!mobileToggle || !primaryNav) return;
    primaryNav.classList.add('is-open');
    mobileToggle.setAttribute('aria-expanded', 'true');
    mobileToggle.setAttribute('aria-label', 'Fechar menu de navegação');
  };

  if (mobileToggle && primaryNav) {
    const compactHeader = window.matchMedia('(max-width: 1199px)');
    compactHeader.addEventListener('change', closeMobileMenu);
    mobileToggle.addEventListener('click', function () {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    // Fecha ao clicar em um link de âncora
    primaryNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        closeMobileMenu();
      });
    });

    // Fecha ao pressionar Escape
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        closeMobileMenu();
        mobileToggle.focus();
      }
    });

    // Fecha ao clicar fora do menu
    document.addEventListener('click', function (event) {
      if (
        primaryNav.classList.contains('is-open') &&
        !primaryNav.contains(event.target) &&
        !mobileToggle.contains(event.target)
      ) {
        closeMobileMenu();
      }
    });
  }

  // 3. Destaque automático da seção ativa na barra de navegação
  if ('IntersectionObserver' in window && navLinks.length > 0) {
    const sections = [];
    navLinks.forEach(function (link) {
      const targetId = link.getAttribute('href');
      if (targetId && targetId.length > 1) {
        const section = document.querySelector(targetId);
        if (section) sections.push(section);
      }
    });

    if (sections.length > 0) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              const id = '#' + entry.target.id;
              navLinks.forEach(function (link) {
                const isMatch = link.getAttribute('href') === id;
                link.classList.toggle('active', isMatch);
                if (isMatch) {
                  link.setAttribute('aria-current', 'true');
                } else {
                  link.removeAttribute('aria-current');
                }
              });
            }
          });
        },
        {
          rootMargin: '-25% 0px -60% 0px',
          threshold: 0
        }
      );

      sections.forEach(function (section) {
        observer.observe(section);
      });
    }
  }

  // 4. Clique de contato, sem registrar sintomas, mensagens ou dados do paciente.
  const trackableLinks = document.querySelectorAll('a[href^="https://wa.me/"]');
  trackableLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      window.trackWhatsAppClick(link);
    });
  });

});
