// «Avísame»: guarda el correo en la tabla waitlist del Supabase de Kakun (migración lista_avisame de finam-app).
// La clave es la pública (anon / publishable), hecha para verse en una web: solo permite apuntarse.
// Mientras falte alguno de los dos datos, el formulario no aparece.
(function () {
  var d = {
    url: 'https://wmjuekgvcvhuqihixpmj.supabase.co',
    clave: 'sb_publishable_hs94tkcd88Lw2fCUs_qIWg_05RRfA97',
    version: '2026-12-30', // fecha de la política de privacidad que se acepta al apuntarse
    idioma: 'es',
    ok: '¡Hecho! Te escribimos el día que salga.',
    mal: 'Revisa el correo: parece que falta algo.',
    error: 'No hemos podido guardarlo. Prueba otra vez en un rato.',
    enviando: 'Guardando…',
  };
  var form = document.getElementById('avisame');
  if (!d.url || !d.clave) return;
  form.hidden = false;
  // En /plantilla/ el formulario trae su propio texto y, al apuntarse, aparece la descarga.
  d.ok = form.dataset.ok || d.ok;
  var regalo = document.getElementById('regalo');
  var sinFormulario = document.getElementById('sin-formulario');
  if (sinFormulario) sinFormulario.hidden = true;
  var estado = form.querySelector('.avisame-estado');
  var boton = form.querySelector('button');
  function decir(texto, clase) {
    estado.textContent = texto;
    estado.className = 'avisame-estado ' + clase;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var campo = form.elements.email;
    campo.value = campo.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(campo.value)) {
      decir(d.mal, 'mal');
      campo.focus();
      return;
    }
    function listo() {
      form.classList.add('hecho');
      decir(d.ok, 'ok');
      if (regalo) regalo.hidden = false;
    }
    // Campo que una persona no ve: si viene relleno, es un robot.
    if (form.elements.web.value) return listo();
    boton.disabled = true;
    decir(d.enviando, '');
    fetch(d.url + '/rest/v1/rpc/join_waitlist', {
      method: 'POST',
      headers: { apikey: d.clave, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_email: campo.value, p_lang: d.idioma, p_privacy_version: d.version }),
    }).then(function (r) {
      if (r.ok) return listo();
      return r.json().then(function (j) {
        decir(j.message === 'correo_no_valido' ? d.mal : d.error, 'mal');
      });
    }).catch(function () {
      decir(d.error, 'mal');
    }).then(function () {
      boton.disabled = false;
    });
  });
})();
