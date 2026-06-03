/* ============================================================
   Talabartería Artesanal — main.js
   Requiere: jQuery 3.7+, Bootstrap 5.3+
   ============================================================ */

/* ── Estado global de sliders ── */
const sliderState = {};
const sliderTimers = {};

/* ── Carrito ── */
let cart = [];

/* ============================================================
   SLIDER DE PRODUCTO
   ============================================================ */
function sliderInit(id) {
  if (sliderState[id] !== undefined) return;
  const total = $('#' + id + ' .prod-slide').length;
  sliderState[id] = 0;
  if (total > 1) {
    sliderTimers[id] = setInterval(function () {
      sliderMove(id, 1);
    }, 4000);
  }
}

function sliderMove(id, dir) {
  const slides = $('#' + id + ' .prod-slide');
  const total  = slides.length;
  if (total < 2) return;
  let cur = sliderState[id] || 0;
  slides.eq(cur).removeClass('active');
  cur = (cur + dir + total) % total;
  slides.eq(cur).addClass('active');
  sliderState[id] = cur;
  sliderDotsUpdate(id, cur, total);
  if (sliderTimers[id]) {
    clearInterval(sliderTimers[id]);
    sliderTimers[id] = setInterval(function () { sliderMove(id, 1); }, 4000);
  }
}

function sliderGo(id, index) {
  const slides = $('#' + id + ' .prod-slide');
  const total  = slides.length;
  slides.eq(sliderState[id] || 0).removeClass('active');
  slides.eq(index).addClass('active');
  sliderState[id] = index;
  sliderDotsUpdate(id, index, total);
  if (sliderTimers[id]) {
    clearInterval(sliderTimers[id]);
    sliderTimers[id] = setInterval(function () { sliderMove(id, 1); }, 4000);
  }
}

function sliderDotsUpdate(id, cur, total) {
  const dotsWrap = $('#dots-' + id + ' .sdot');
  dotsWrap.removeClass('active');
  dotsWrap.eq(cur).addClass('active');
}

/* ============================================================
   CARRITO — funciones
   ============================================================ */

/** Devuelve el alt de la imagen activa en un slider */
function getActiveSlideAlt(sliderId) {
  const active = $('#' + sliderId + ' .prod-slide.active img');
  return active.length ? active.attr('alt') : '';
}

/** Agrega un producto al carrito tomando el modelo del slide activo */
function addToCart(sliderId, name, price) {
  const modelName = getActiveSlideAlt(sliderId);
  const item = {
    id:    sliderId,
    name:  name,
    model: modelName || name,
    price: price
  };
  cart.push(item);
  updateCartBadge();
  showCartToast('Añadiste <strong>' + name + '</strong> al carrito.');
}

/** Función para añadir desde index.html (sin slider) */
function addToCartHome(name, price) {
  const item = { id: 'home-' + Date.now(), name: name, model: name, price: price };
  cart.push(item);
  updateCartBadge();
  // Mostrar toast en index
  const toastEl = document.getElementById('cartToastIndex');
  if (toastEl) {
    document.getElementById('cartToastIndexText').innerHTML = 'Añadiste <strong>' + name + '</strong> al carrito.';
    toastEl.style.display = 'block';
    clearTimeout(window._indexToastTimer);
    window._indexToastTimer = setTimeout(function(){ toastEl.style.display='none'; }, 4000);
  } else {
    showCartToast('Añadiste <strong>' + name + '</strong> al carrito.');
  }
}

/** Muestra el toast verde bonito de carrito */
function showCartToast(htmlMsg) {
  const el = document.getElementById('cartToastCustom');
  if (!el) return;
  document.getElementById('cartToastText').innerHTML = htmlMsg;
  el.style.display = 'block';
  clearTimeout(window._cartToastTimer);
  window._cartToastTimer = setTimeout(function(){ el.style.display='none'; }, 4000);
}

/** Actualiza el contador del ícono del carrito en la navbar */
function updateCartBadge() {
  const badge = $('#cartBadge');
  if (cart.length > 0) {
    badge.text(cart.length).show();
  } else {
    badge.hide();
  }
}

/** Elimina un item del carrito por su índice */
function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartBadge();
  renderCartModal();
}

/** Renderiza el contenido del modal del carrito */
function renderCartModal() {
  const body = $('#cartModalBody');
  body.empty();

  if (cart.length === 0) {
    body.html('<p class="text-center py-4" style="color:var(--gris-texto);">Tu carrito está vacío.</p>');
    $('#btnSendWhatsapp').hide();
    return;
  }

  let html = '<ul class="list-group list-group-flush">';
  cart.forEach(function (item, i) {
    html += '<li class="list-group-item d-flex justify-content-between align-items-start" style="background:transparent;border-color:var(--crema-oscuro);">';
    html += '<div>';
    html += '<div style="font-family:\'Playfair Display\',serif;font-weight:600;color:var(--cafe-oscuro);">' + item.name + '</div>';
    html += '<small style="color:var(--gris-texto);">Modelo: ' + item.model + '</small><br>';
    html += '<small style="color:var(--naranja);font-weight:700;">' + item.price + '</small>';
    html += '</div>';
    html += '<button onclick="removeFromCart(' + i + ')" style="background:none;border:none;color:#c0392b;font-size:1.1rem;cursor:pointer;" title="Eliminar"><i class="bi bi-trash"></i></button>';
    html += '</li>';
  });
  html += '</ul>';
  body.html(html);
  $('#btnSendWhatsapp').show();
}

/** Abre el modal del carrito */
function openCart() {
  renderCartModal();
  new bootstrap.Modal(document.getElementById('cartModal')).show();
}

/** Envía el pedido por WhatsApp */
function sendToWhatsapp() {
  if (cart.length === 0) return;

  let msg = '¡Hola! Me interesa realizar el siguiente pedido:%0A%0A';
  cart.forEach(function (item, i) {
    msg += (i + 1) + '. *' + item.name + '*%0A';
    msg += '   Modelo: ' + item.model + '%0A';
    msg += '   Precio: ' + item.price + '%0A%0A';
  });
  msg += 'Por favor indíquenme disponibilidad y forma de pago. ¡Gracias!';

  window.open('https://wa.me/573017016473?text=' + msg, '_blank');
}

/* ============================================================
   MODAL DE PRODUCTO
   ============================================================ */
let _currentModalProduct = { name: '', price: '' };

function solicitarProductoWA() {
  const n = _currentModalProduct.name;
  const p = _currentModalProduct.price;
  const msg = encodeURIComponent('¡Hola! Estoy interesado/a en el producto:\n\n*' + n + '*\nPrecio: ' + p + '\n\nPor favor indíquenme disponibilidad y forma de pago. ¡Gracias!');
  window.open('https://wa.me/573017016473?text=' + msg, '_blank');
}

function openProduct(name, desc, price, category, images) {
  _currentModalProduct = { name: name, price: price };

  const catLabels = {
    sillas:     'Sillas de Montar',
    riendas:    'Riendas',
    frenos:     'Frenos y Bocados',
    accesorios: 'Accesorios'
  };

  $('#modalTitle').text(name);
  $('#modalName').text(name);
  $('#modalDesc').text(desc);
  $('#modalPrice').text(price);
  $('#modalBadge').text(catLabels[category] || category);

  const slider = $('#modalSlider');
  slider.empty();

  if (images && images.length > 0) {
    images.forEach(function (src, i) {
      slider.append(
        '<div class="prod-slide' + (i === 0 ? ' active' : '') + '">' +
        '<img src="' + src + '" alt="' + name + '" style="width:100%;height:300px;object-fit:cover;">' +
        '</div>'
      );
    });
    if (images.length > 1) {
      slider.append('<button class="slider-prev" onclick="sliderMove(\'modalSlider\',-1)"><i class="bi bi-chevron-left"></i></button>');
      slider.append('<button class="slider-next" onclick="sliderMove(\'modalSlider\', 1)"><i class="bi bi-chevron-right"></i></button>');
      let dots = '<div class="slider-dots" id="dots-modalSlider">';
      images.forEach(function (_, i) {
        dots += '<span class="sdot' + (i === 0 ? ' active' : '') + '" onclick="sliderGo(\'modalSlider\',' + i + ')"></span>';
      });
      dots += '</div>';
      slider.append(dots);
    }
  }

  delete sliderState['modalSlider'];
  if (sliderTimers['modalSlider']) { clearInterval(sliderTimers['modalSlider']); }
  sliderInit('modalSlider');

  new bootstrap.Modal(document.getElementById('productModal')).show();
}

/** Renderiza el carrito del index */
function renderCartModalIndex() {
  const body = document.getElementById('cartModalIndexBody');
  if (!body) return;
  body.innerHTML = '';
  if (cart.length === 0) {
    body.innerHTML = '<p class="text-center py-4" style="color:var(--gris-texto);">Tu carrito está vacío.</p>';
    const btn = document.getElementById('btnSendWhatsappIndex');
    if (btn) btn.style.display = 'none';
    return;
  }
  let html = '<ul class="list-group list-group-flush">';
  cart.forEach(function(item, i) {
    html += '<li class="list-group-item d-flex justify-content-between align-items-start" style="background:transparent;border-color:var(--crema-oscuro);">';
    html += '<div><div style="font-family:\'Playfair Display\',serif;font-weight:600;color:var(--cafe-oscuro);">' + item.name + '</div>';
    html += '<small style="color:var(--naranja);font-weight:700;">' + item.price + '</small></div>';
    html += '<button onclick="removeFromCartIndex(' + i + ')" style="background:none;border:none;color:#c0392b;font-size:1.1rem;cursor:pointer;" title="Eliminar"><i class="bi bi-trash"></i></button>';
    html += '</li>';
  });
  html += '</ul>';
  body.innerHTML = html;
  const btn = document.getElementById('btnSendWhatsappIndex');
  if (btn) btn.style.display = 'inline-block';
}

function removeFromCartIndex(index) {
  cart.splice(index, 1);
  updateCartBadge();
  renderCartModalIndex();
}

function sendToWhatsappIndex() {
  sendToWhatsapp();
}

/** Abre el carrito desde index */
function openCartIndex() {
  renderCartModalIndex();
  const el = document.getElementById('cartModalIndex');
  if (el) new bootstrap.Modal(el).show();
}

/* ============================================================
   BREVO — Envío formulario de contacto
   ============================================================ */
async function sendBrevoEmail(nombre, email, asunto, mensaje) {
  const BREVO_API_KEY = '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'; // Reemplaza con tu API key de Brevo
  const body = {
    sender: { name: 'Talabartería Artesanal', email: 'santiagosaezbeleno@gmail.com' },
    to: [{ email: 'ssaezbeleno16@correo.unicordoba.edu.co', name: 'Talabartería Artesanal' }],
    replyTo: { email: email, name: nombre },
    subject: 'Formulario de contacto — ' + asunto,
    htmlContent:
      '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">' +
      '<div style="background:#3a2a1a;padding:20px 30px;">' +
      '<h2 style="color:#f5ecd7;margin:0;font-size:1.3rem;">Talabartería Artesanal</h2>' +
      '<p style="color:#d4a853;margin:4px 0 0;font-size:0.85rem;">Nuevo mensaje del formulario de contacto</p>' +
      '</div>' +
      '<div style="padding:30px;background:#fff;border:1px solid #eee;">' +
      '<table style="width:100%;border-collapse:collapse;">' +
      '<tr><td style="padding:8px 0;color:#888;font-size:0.85rem;width:100px;">Nombre</td>' +
      '<td style="padding:8px 0;color:#3a2a1a;font-weight:600;">' + nombre + '</td></tr>' +
      '<tr><td style="padding:8px 0;color:#888;font-size:0.85rem;">Correo</td>' +
      '<td style="padding:8px 0;color:#3a2a1a;">' + email + '</td></tr>' +
      '<tr><td style="padding:8px 0;color:#888;font-size:0.85rem;">Asunto</td>' +
      '<td style="padding:8px 0;color:#3a2a1a;">' + asunto + '</td></tr>' +
      '</table>' +
      '<hr style="border:none;border-top:1px solid #eee;margin:16px 0;">' +
      '<p style="color:#555;font-size:0.9rem;line-height:1.6;white-space:pre-line;">' + mensaje + '</p>' +
      '</div>' +
      '<div style="background:#f5ecd7;padding:14px 30px;text-align:center;">' +
      '<p style="color:#888;font-size:0.75rem;margin:0;">© 2026 Talabartería Artesanal · Sahagún, Córdoba</p>' +
      '</div></div>'
  };
  const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': BREVO_API_KEY
    },
    body: JSON.stringify(body)
  });
  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.message || 'Error al enviar');
  }
  return true;
}
$(function () {

  /* ── Inicializar sliders ── */
  $('.prod-slider').each(function () {
    sliderInit(this.id);
  });

  /* ── Navbar scroll ── */
  $(window).on('scroll', function () {
    const st = $(this).scrollTop();
    st > 400 ? $('#scrollTop').css('display', 'flex') : $('#scrollTop').hide();

    const sections = ['inicio', 'destacados', 'nosotros', 'servicios', 'contacto'];
    sections.forEach(function (id) {
      const el = $('#' + id);
      if (!el.length) return;
      const top = el.offset().top - 100;
      const bot = top + el.outerHeight();
      if (st >= top && st < bot) {
        $('.nav-link').removeClass('active');
        $('.nav-link[href="#' + id + '"]').addClass('active');
      }
    });
  });

  $('#scrollTop').on('click', function () {
    $('html, body').animate({ scrollTop: 0 }, 400);
  });

  $('.nav-link').on('click', function () {
    $('#navMenu').collapse('hide');
  });

  function checkFade() {
    $('.fade-up').each(function () {
      if ($(window).scrollTop() + $(window).height() > $(this).offset().top + 60) {
        $(this).addClass('visible');
      }
    });
  }
  $(window).on('scroll', checkFade);
  checkFade();

  /* ── Filtros del catálogo ── */
  $('#filterTabs').on('click', '.filter-tab', function () {
    $('#filterTabs .filter-tab').removeClass('active');
    $(this).addClass('active');
    const filter = $(this).data('filter');
    if (filter === 'all') {
      $('.product-item').fadeIn(300);
    } else {
      $('.product-item').each(function () {
        $(this).data('category') === filter ? $(this).fadeIn(300) : $(this).fadeOut(200);
      });
    }
  });

  /* ── Formulario de contacto con Brevo ── */
  $('#contactForm').on('submit', async function (e) {
    e.preventDefault();
    const nombre  = $('#nombre').val().trim();
    const email   = $('#email').val().trim();
    const asunto  = $('#asunto').val();
    const mensaje = $('#mensaje').val().trim();
    if (!nombre || !email || !asunto || !mensaje) {
      showToast('Por favor completa todos los campos.', 'danger');
      return;
    }
    const btn = $(this).find('button[type="submit"]');
    btn.prop('disabled', true).html('<i class="bi bi-hourglass-split me-2"></i>Enviando…');
    try {
      await sendBrevoEmail(nombre, email, asunto, mensaje);
      showToast('¡Mensaje enviado! Te contactaremos pronto, ' + nombre + '.', 'success');
      this.reset();
    } catch (err) {
      showToast('Hubo un error al enviar. Inténtalo de nuevo.', 'danger');
      console.error('Brevo error:', err);
    } finally {
      btn.prop('disabled', false).html('<i class="bi bi-send me-2"></i>Enviar Mensaje');
    }
  });

  /* ── Smooth scroll ── */
  $('a[href^="#"]').on('click', function (e) {
    const target = $(this.hash);
    if (!target.length) return;
    e.preventDefault();
    $('html, body').animate({ scrollTop: target.offset().top - 68 }, 500);
  });

  /* ── Limpiar slider modal al cerrar ── */
  $('#productModal').on('hidden.bs.modal', function () {
    if (sliderTimers['modalSlider']) {
      clearInterval(sliderTimers['modalSlider']);
      delete sliderTimers['modalSlider'];
    }
    delete sliderState['modalSlider'];
  });

  /* ── Badge inicial del carrito ── */
  updateCartBadge();

});

/* ── Toast helper ── */
function showToast(msg, type) {
  const toast = $('#toastMsg');
  toast.removeClass('bg-success bg-danger').addClass('bg-' + type);
  $('#toastText').text(msg);
  new bootstrap.Toast(toast[0], { delay: 4000 }).show();
}
