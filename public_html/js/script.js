
document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // ELEMENTOS PRINCIPALES
  // ==========================================

  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('.main-nav');
  const dropdown = document.querySelector('.has-dropdown');
  const dropdownToggle = document.querySelector('.dropdown-toggle');
  const toast = document.querySelector('.toast');

  // ==========================================
  // AÑO AUTOMÁTICO DEL FOOTER
  // ==========================================

  const yearElement = document.getElementById('year');

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // ==========================================
  // MENÚ DE NAVEGACIÓN MÓVIL
  // ==========================================

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');

      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute(
        'aria-label',
        isOpen ? 'Cerrar menú' : 'Abrir menú'
      );
    });
  }

  // ==========================================
  // MENÚ DESPLEGABLE DE SERVICIOS
  // ==========================================

  if (dropdown && dropdownToggle) {
    dropdownToggle.addEventListener('click', (event) => {
      event.stopPropagation();

      const isOpen = dropdown.classList.toggle('open');

      dropdownToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Cerrar al hacer clic fuera del desplegable
    document.addEventListener('click', (event) => {
      if (!dropdown.contains(event.target)) {
        dropdown.classList.remove('open');
        dropdownToggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Cerrar con Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        dropdown.classList.remove('open');
        dropdownToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ==========================================
  // NOTIFICACIONES TOAST
  // ==========================================

  let toastTimer;

  function showToast(message) {
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2600);
  }


  // ==========================================
  // NAVEGACIÓN ENTRE SECCIONES
  // ==========================================

  const internalLinks = document.querySelectorAll(
    '.main-nav a[href^="#"], .primary-cta[href^="#"], .site-footer a[href="#inicio"]'
  );

  internalLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      const target = document.querySelector(targetId);

      // Enlaces reservados para futuras funcionalidades
      if (link.hasAttribute('data-future')) {
        event.preventDefault();
        showToast('Esta funcionalidad estará disponible próximamente.');
      } else if (target) {
        event.preventDefault();

        const reduceMotion = window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        ).matches;

        // Volver al inicio absoluto de la página
        if (targetId === '#inicio') {
          window.scrollTo({
            top: 0,
            behavior: reduceMotion ? 'auto' : 'smooth'
          });
        } else {
          target.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      }

      // Cerrar menú móvil después de seleccionar una opción
      if (mainNav) {
        mainNav.classList.remove('open');
      }

      if (menuToggle) {
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menú');
      }

      if (dropdown) {
        dropdown.classList.remove('open');
      }

      if (dropdownToggle) {
        dropdownToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });


  // ==========================================
  // VOLVER AL INICIO DESDE EL LOGO
  // ==========================================

  document.querySelectorAll('.brand, .footer-brand').forEach((element) => {
    element.addEventListener('click', (event) => {
      event.preventDefault();

      const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      window.scrollTo({
        top: 0,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    });
  });

  // ==========================================
  // CARRUSEL PRINCIPAL DEL HERO
  // ==========================================

  const hero = document.querySelector('.hero');
  const heroCarousel = document.querySelector('.hero-photo');

  if (hero && heroCarousel) {
    const slides = Array.from(
      heroCarousel.querySelectorAll('.hero-slide')
    );

    const indicators = Array.from(
      document.querySelectorAll('.hero-indicators button')
    );

    // Textos que cambian junto con la imagen
    const heroTitle = document.querySelector('#hero-title');
    const heroHighlight = heroTitle.querySelector('span');
    const heroCopy = document.querySelector('.hero-copy');

    // Alto del bloque de texto más largo (título + párrafo)
    let textHeight = 0;

    // Escribe el texto de una imagen (definido en index.html)
    function setHeroText(slide) {
      heroTitle.firstChild.textContent = `${slide.dataset.title} `;
      heroHighlight.textContent = slide.dataset.highlight;
      heroCopy.textContent = slide.dataset.text;

      // El espacio sobrante queda debajo del párrafo, así el botón no salta
      heroCopy.style.marginBottom = '';

      if (textHeight) {
        const spare = textHeight - heroTitle.offsetHeight - heroCopy.offsetHeight;
        const margin = parseFloat(getComputedStyle(heroCopy).marginBottom);
        heroCopy.style.marginBottom = `${margin + spare}px`;
      }
    }

    // Mide el texto más largo (se repite al cambiar el tamaño de pantalla)
    function reserveTextHeight() {
      textHeight = 0;
      let tallest = 0;

      slides.forEach((slide) => {
        setHeroText(slide);
        tallest = Math.max(tallest, heroTitle.offsetHeight + heroCopy.offsetHeight);
      });

      textHeight = tallest;
      setHeroText(slides[currentSlide]);
    }

    let currentSlide = 0;
    let carouselInterval = null;

    const carouselDuration = 3000; // Tiempo por imagen (milisegundos)

    function showSlide(index) {
      if (!slides.length) return;

      currentSlide = (index + slides.length) % slides.length;

      slides.forEach((slide, slideIndex) => {
        const isActive = slideIndex === currentSlide;

        slide.classList.toggle('active', isActive);
        slide.setAttribute('aria-hidden', String(!isActive));
      });

      setHeroText(slides[currentSlide]);

      indicators.forEach((indicator, indicatorIndex) => {
        const isActive = indicatorIndex === currentSlide;

        indicator.classList.toggle('selected', isActive);
        indicator.setAttribute('aria-current', String(isActive));
      });
    }

    function nextSlide() {
      showSlide(currentSlide + 1);
    }

    function startCarousel() {
      if (slides.length <= 1) return;

      stopCarousel();

      // No rotar si el visitante pidió reducir el movimiento
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      carouselInterval = setInterval(() => {
        nextSlide();
      }, carouselDuration);
    }

    function stopCarousel() {
      if (carouselInterval) {
        clearInterval(carouselInterval);
        carouselInterval = null;
      }
    }

    // Activar la primera imagen
    if (slides.length > 0) {
      showSlide(0);
      startCarousel();

      reserveTextHeight();
      window.addEventListener('resize', reserveTextHeight);
      document.fonts?.ready.then(reserveTextHeight);
    }

    // Cada botón muestra su imagen y reinicia los 3 segundos
    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => {
        showSlide(index);
        startCarousel();
      });
    });

    // Pausar cuando el usuario no está viendo el hero
    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              startCarousel();
            } else {
              stopCarousel();
            }
          });
        },
        { threshold: 0.1 }
      );

      heroObserver.observe(hero);
    }

    // Respetar la preferencia de movimiento reducido
    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    if (motionPreference.matches) {
      stopCarousel();
    }

    motionPreference.addEventListener?.('change', (event) => {
      if (event.matches) {
        stopCarousel();
      } else {
        startCarousel();
      }
    });
  }

  // ==========================================
  // RESALTAR LA SECCIÓN ACTIVA EN EL MENÚ
  // ==========================================

  const navigationLinks = document.querySelectorAll(
    '.main-nav a[href^="#"]:not([data-future])'
  );

  const sections = document.querySelectorAll(
    '#inicio, #servicios, #por-que-elegirnos, #informacion'
  );

  if ('IntersectionObserver' in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          navigationLinks.forEach((link) => {
            const isActive =
              link.getAttribute('href') === `#${entry.target.id}`;

            link.classList.toggle('active', isActive);
          });
        });
      },
      {
        rootMargin: '-25% 0px -65% 0px',
        threshold: 0
      }
    );

    sections.forEach((section) => {
      sectionObserver.observe(section);
    });
  }

  // ==========================================
  // FORMULARIO DE CONTACTO POR WHATSAPP
  // ==========================================

  const contactForm = document.querySelector('.contact-form');

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const formData = new FormData(contactForm);

      const name = formData.get('name') || '';
      const email = formData.get('email') || '';
      const phone = formData.get('phone') || '';
      const service = formData.get('service') || '';
      const message = formData.get('message') || '';

      const whatsappMessage = [
        'Hola, Global Nexus Duo.',
        '',
        'Quisiera solicitar información sobre sus servicios.',
        '',
        `Nombre: ${name}`,
        `Correo: ${email}`,
        `Teléfono: ${phone}`,
        `Servicio de interés: ${service}`,
        '',
        `Mensaje: ${message}`
      ].join('\n');

      const whatsappURL =
        `https://wa.me/573219482557?text=${encodeURIComponent(whatsappMessage)}`;

      window.open(whatsappURL, '_blank', 'noopener,noreferrer');

      showToast('Tu mensaje está listo para enviarse por WhatsApp.');

      contactForm.reset();
    });
  }

  // ==========================================
  // FORMULARIO DE CORREO EMPRESARIAL
  // REDACCIÓN MEDIANTE GMAIL
  // ==========================================

  const emailForm = document.querySelector('#emailContactForm');
  const emailStatus = document.querySelector('#emailFormStatus');

  if (emailForm) {

    // Mostrar mensajes de estado

    function showEmailStatus(message, type) {

      if (!emailStatus) return;

      emailStatus.textContent = message;
      emailStatus.className = `email-form-status ${type}`;
      emailStatus.hidden = false;

    }

    // Preparar correo mediante Gmail

    emailForm.addEventListener('submit', (event) => {

      event.preventDefault();

      // Validación nativa de los campos

      if (!emailForm.reportValidity()) {
        return;
      }

      // Obtener los datos del formulario

      const formData = new FormData(emailForm);

      const name = formData.get('name') || '';
      const company = formData.get('company') || '';
      const email = formData.get('email') || '';
      const phone = formData.get('phone') || '';
      const service = formData.get('service') || '';
      const message = formData.get('message') || '';

      // Asunto del correo

      const subject = 'Nueva consulta desde Global Nexus Duo';

      // Contenido del correo

      const emailMessage = [
        'Nueva consulta recibida desde la página web de Global Nexus Duo.',
        '',
        'DATOS DEL CONTACTO',
        '------------------------------',
        `Nombre: ${name}`,
        `Empresa: ${company || 'No especificada'}`,
        `Correo electrónico: ${email}`,
        `Celular: ${phone}`,
        `Servicio de interés: ${service}`,
        '',
        'MENSAJE',
        '------------------------------',
        message,
        '',
        'Autorización de tratamiento de datos: Aceptada mediante el formulario web.'
      ].join('\n');

      // Construir enlace de redacción de Gmail

      const gmailURL =
        'https://mail.google.com/mail/?view=cm&fs=1' +
        '&to=' + encodeURIComponent('Operaciongnexus@gmail.com') +
        '&su=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(emailMessage);

      // Abrir Gmail en una pestaña nueva

      const gmailWindow = window.open(gmailURL, '_blank');

      if (gmailWindow) {
        gmailWindow.opener = null;
      }

      // Informar al visitante

      showEmailStatus(
        'Se ha abierto Gmail con tu consulta preparada. Revisa los datos y pulsa "Enviar" en Gmail para completar el envío.',
        'success'
      );

    });

  }

});
