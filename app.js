(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const main = $('#main'), dialog = $('#kyc-dialog');
  const CERT = ['sign'];                          // módulos que necesitan el certificado y, por tanto, Identificación (Seguimiento usa el poder)
  const active = () => MODULES.filter(m => S.on[m]);

  /* ?m=id,kyc permite enviar una configuración por enlace */
  const params = new URLSearchParams(location.search);
  if (params.has('m')) { const want = params.get('m').split(','); MODULES.forEach(m => { S.on[m] = want.includes(m); }); fixDependencies(); }
  function fixDependencies() {
    if (S.on.monitor && !S.on.kyc && !S.on.opendata) S.on.opendata = true;
    if (CERT.some(m => S.on[m])) S.on.id = true;
  }
  function syncUrl() {
    const p = new URLSearchParams();
    if (lang === 'en') p.set('lang', 'en');
    if (active().length < MODULES.length) p.set('m', active().join(','));
    if (S.on.kyc && S.form !== 'kyc') p.set('f', S.form);
    try { history.replaceState(null, '', location.pathname + (String(p) ? '?' + String(p).replace(/%2C/g, ',') : '')); } catch (e) { /* abierto como archivo local */ }
  }

  function toggle(m) {
    const before = { ...S.on };
    S.on[m] = !S.on[m];
    if (S.on[m]) fixDependencies();
    else {
      if (m === 'id') CERT.forEach(k => { S.on[k] = false; });
      if (!S.on.kyc && !S.on.opendata) S.on.monitor = false;
    }
    const added = MODULES.filter(k => k !== m && S.on[k] && !before[k]), removed = MODULES.filter(k => k !== m && !S.on[k] && before[k]), name = shortName(m);
    S.notice = added.length ? t(`También hemos activado ${listNames(added)}: ${name} lo necesita.`, `We have also switched on ${listNames(added)}: ${name} needs it.`)
      : removed.length ? t(`También hemos desactivado ${listNames(removed)}: sin ${name} no ${removed.length > 1 ? "funcionan" : "funciona"}.`, `We have also switched off ${listNames(removed)}: ${removed.length > 1 ? "they do" : "it does"} not work without ${name}.`) : '';
    restartJourney(); render(); $(`[data-toggle="${m}"]`).focus();
  }
  function restartJourney() { S.step = 'start'; S.choice = { process: null, id: null }; S.uploads.clear(); S.photos = { front: false, back: false }; S.answers = {}; S.result = null; S.json = false; }

  /* ---------- 1 · Configuración ---------- */
  const SETUP = {   // módulos con botón de configuración
    kyc: () => { const n = S.fields.size + S.custom.length; return t(`Configurar preguntas (${n})`, `Configure questions (${n})`); },
    fraud: () => t(`Configurar comprobaciones (${S.checks.size})`, `Configure checks (${S.checks.size})`),
    opendata: () => t(`Configurar documentos (${S.docs.size})`, `Configure documents (${S.docs.size})`),
    monitor: () => t(`Configurar alertas (${S.alerts.size})`, `Configure alerts (${S.alerts.size})`)
  };
  function renderConfig() {
    main.innerHTML = `<div class="head"><div><h1>${t('¿Qué módulos quieres activar?', 'Which modules do you want to switch on?')}</h1><p>${t('El recorrido del cliente y lo que recibes cambian según tu selección.', 'The customer journey and what you receive change with your selection.')}</p></div><button class="primary" type="button" id="to-journey" ${active().length ? '' : 'disabled'}>${t('Ver customer journey', 'View customer journey')}</button></div>
      <div class="modules">${MODULES.map(m => { const d = MOD[m](); return `<section class="module ${S.on[m] ? 'is-on' : ''}" aria-labelledby="m-${m}"><div class="module-top"><span class="module-icon">${ICON[m]}</span><button class="switch" type="button" role="switch" aria-checked="${S.on[m]}" aria-labelledby="m-${m}" data-toggle="${m}"></button></div><h2 id="m-${m}">${d.name}</h2><p>${d.text}</p>${SETUP[m] && S.on[m] ? `<div class="module-foot"><button class="link" type="button" data-setup="${m}">${SETUP[m]()}</button></div>` : ''}</section>`; }).join('')}</div><p class="notice" role="status">${S.notice}</p>`;
    $$('[data-toggle]').forEach(b => b.addEventListener('click', () => toggle(b.dataset.toggle)));
    $('#to-journey').addEventListener('click', () => setPhase('journey'));
    $$('[data-setup]').forEach(b => b.addEventListener('click', () => openDialog(b.dataset.setup)));
  }
  function accessLine() {   // códigos del proceso automático; cuentan también los documentos de Opendata
    const a = accesses().map(k => ACCESS()[k]);
    return !a.length ? t('Todas las respuestas las da el cliente: no hace falta ningún acceso.', 'The customer gives every answer: no access is needed.')
      : a.length > 1 ? t(`En el proceso automático, el cliente introduce <strong>2 códigos</strong>: ${a.join(' y ')}.`, `In the automatic process, the customer enters <strong>2 codes</strong>: ${a.join(' and ')}.`)
      : t(`En el proceso automático, el cliente introduce <strong>1 código</strong>: ${a[0]}.`, `In the automatic process, the customer enters <strong>1 code</strong>: ${a[0]}.`);
  }
  let dialogKind = 'kyc';
  function openDialog(kind) { dialogKind = kind; renderDialog(); dialog.showModal(); }
  function renderDialog() { dialog.classList.toggle('is-narrow', ['fraud', 'monitor'].includes(dialogKind)); ({ kyc: renderForm, fraud: renderChecks, opendata: renderDocs, monitor: renderAlerts })[dialogKind](); }
  function renderForm() {
    const keys = Object.keys(FIELDS), row = k => { const f = FIELDS[k](); return `<label class="check"><input type="checkbox" data-field="${k}" ${S.fields.has(k) ? 'checked' : ''}><span>${f.l}</span>${f.opts ? '' : `<small>${f.sms ? t('Cl@ve o SMS', 'Cl@ve or SMS') : t('Solo Cl@ve', 'Cl@ve only')}</small>`}</label>`; };
    dialog.setAttribute('aria-labelledby', 'kyc-title');
    dialog.innerHTML = `<div class="dialog-head"><h2 id="kyc-title">${t('Tu formulario', 'Your form')}</h2><p>${t('Parte de una plantilla y ajusta las preguntas que verá el cliente.', 'Start from a template and adjust the questions the customer will see.')}</p><div class="templates">${Object.keys(FORMS).map(k => `<button type="button" data-form="${k}" aria-pressed="${S.form === k}"><strong>${FORMS[k]().name}</strong><span>${FORMS[k]().text}</span></button>`).join('')}</div></div>
      <div class="dialog-body"><div><h3>${t('Se autorrellenan', 'Filled in automatically')}</h3>${keys.filter(k => !FIELDS[k]().opts).map(row).join('')}</div>
      <div><h3>${t('Las contesta el cliente', 'Answered by the customer')}</h3>${keys.filter(k => FIELDS[k]().opts).map(row).join('')}${S.custom.map((q, i) => `<div class="check"><span>${esc(q)}</span><button type="button" data-remove="${i}" aria-label="${t('Quitar', 'Remove')}: ${esc(q)}">${t('Quitar', 'Remove')}</button></div>`).join('')}
      <form class="add"><input id="custom-q" maxlength="80" aria-label="${t('Nueva pregunta', 'New question')}" placeholder="${t('Escribe tu propia pregunta', 'Write your own question')}"><button class="secondary">${t('Añadir', 'Add')}</button></form></div></div>
      <div class="dialog-foot"><p class="dialog-access" id="kyc-access" role="status">${accessLine()}</p><button class="primary" type="button" id="close-kyc">${t('Guardar formulario', 'Save form')}</button></div>`;
    $$('[data-form]', dialog).forEach(b => b.addEventListener('click', () => { setForm(b.dataset.form); renderDialog(); $(`[data-form="${S.form}"]`).focus(); }));
    $$('[data-field]', dialog).forEach(c => c.addEventListener('change', () => { c.checked ? S.fields.add(c.dataset.field) : S.fields.delete(c.dataset.field); $('#kyc-access').innerHTML = accessLine(); }));
    $$('[data-remove]', dialog).forEach(b => b.addEventListener('click', () => { S.custom.splice(+b.dataset.remove, 1); S.answers = {}; renderDialog(); $('#custom-q').focus(); }));
    $('.add', dialog).addEventListener('submit', e => { e.preventDefault(); const q = $('#custom-q').value.trim(); if (!q) return; S.custom.push(q); renderDialog(); $('#custom-q').focus(); });
    $('#close-kyc').addEventListener('click', () => dialog.close());
  }
  function checksLine() {
    const n = S.checks.size;
    return !n ? t('Marca al menos una comprobación.', 'Select at least one check.')
      : t(`${n} ${n > 1 ? 'comprobaciones marcadas' : 'comprobación marcada'}.`, `${n} ${n > 1 ? 'checks' : 'check'} selected.`);
  }
  function renderChecks() {
    dialog.setAttribute('aria-labelledby', 'dlg-title');
    dialog.innerHTML = `<div class="dialog-head"><h2 id="dlg-title">${t('Comprobaciones de fraude', 'Fraud checks')}</h2><p>${t('Marca las que necesitas. Cada una funciona por separado.', 'Select the ones you need. Each one works on its own.')}</p></div>
      <div class="dialog-body is-single"><div>${Object.entries(CHECKS()).map(([k, [name, text]]) => `<label class="check is-long"><input type="checkbox" data-check="${k}" ${S.checks.has(k) ? 'checked' : ''}><span><strong>${name}</strong><span>${text}</span></span></label>`).join('')}</div></div>
      <div class="dialog-foot"><p class="dialog-access" id="dlg-access" role="status">${checksLine()}</p><button class="primary" type="button" id="close-dialog" ${S.checks.size ? '' : 'disabled'}>${t('Guardar comprobaciones', 'Save checks')}</button></div>`;
    $$('[data-check]', dialog).forEach(c => c.addEventListener('change', () => { c.checked ? S.checks.add(c.dataset.check) : S.checks.delete(c.dataset.check); $('#dlg-access').innerHTML = checksLine(); $('#close-dialog').disabled = !S.checks.size; }));
    $('#close-dialog').addEventListener('click', () => dialog.close());
  }
  function docsLine() {
    const n = S.docs.size;
    return !n ? t('Marca al menos un documento.', 'Select at least one document.')
      : t(`${n} ${n > 1 ? 'documentos marcados' : 'documento marcado'}.`, `${n} ${n > 1 ? 'documents' : 'document'} selected.`);
  }
  function renderDocs() {
    dialog.setAttribute('aria-labelledby', 'dlg-title');
    dialog.innerHTML = `<div class="dialog-head"><h2 id="dlg-title">${t('Documentos a descargar', 'Documents to download')}</h2><p>${t('Marca los documentos que necesitas. Cada uno llega en PDF y en JSON.', 'Select the documents you need. Each one comes as PDF and JSON.')}</p></div>
      <div class="dialog-body is-even">${DOC_GROUPS().map(([admin, docs]) => `<div><h3>${admin}</h3>${docs.map(([k, n]) => `<label class="check"><input type="checkbox" data-doc="${k}" ${S.docs.has(k) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>`).join('')}</div>
      <div class="dialog-foot"><p class="dialog-access" id="dlg-access" role="status">${docsLine()}</p><button class="primary" type="button" id="close-dialog" ${S.docs.size ? '' : 'disabled'}>${t('Guardar documentos', 'Save documents')}</button></div>`;
    $$('[data-doc]', dialog).forEach(c => c.addEventListener('change', () => { c.checked ? S.docs.add(c.dataset.doc) : S.docs.delete(c.dataset.doc); $('#dlg-access').innerHTML = docsLine(); $('#close-dialog').disabled = !S.docs.size; }));
    $('#close-dialog').addEventListener('click', () => dialog.close());
  }
  function alertsLine() {
    const n = S.alerts.size;
    return n ? t(`Revisamos ${n} ${n > 1 ? 'alertas' : 'alerta'} ${PERIOD_EVERY()[S.period]} durante 5 años.`, `We check ${n} ${n > 1 ? 'alerts' : 'alert'} ${PERIOD_EVERY()[S.period]} for 5 years.`)
      : t('Sin alertas: solo actualizaciones a demanda.', 'No alerts: on-demand updates only.');
  }
  function renderAlerts() {
    const A = ALERTS();
    dialog.setAttribute('aria-labelledby', 'dlg-title');
    dialog.innerHTML = `<div class="dialog-head"><h2 id="dlg-title">${t('Alertas automáticas', 'Automatic alerts')}</h2><p>${t('Revisamos la información del cliente con la periodicidad que elijas y te avisamos si cambia algo. Además, puedes pedir una actualización cuando la necesites.', 'We check the customer’s information as often as you choose and let you know if anything changes. You can also request an update whenever you need it.')}</p></div>
      <div class="dialog-body is-single"><div><h3 id="period-label">${t('Periodicidad', 'Frequency')}</h3><div class="segmented" role="group" aria-labelledby="period-label">${Object.entries(PERIODS()).map(([k, n]) => `<button type="button" aria-pressed="${S.period === k}" data-period="${k}">${n}</button>`).join('')}</div></div>
      <div><h3>${t('Alertas', 'Alerts')}</h3>${Object.keys(A).map(k => `<label class="check"><input type="checkbox" data-alert="${k}" ${S.alerts.has(k) ? 'checked' : ''}><span>${A[k]}</span></label>`).join('')}</div></div>
      <div class="dialog-foot"><p class="dialog-access" id="dlg-access" role="status">${alertsLine()}</p><button class="primary" type="button" id="close-dialog">${t('Guardar alertas', 'Save alerts')}</button></div>`;
    $$('[data-period]', dialog).forEach(b => b.addEventListener('click', () => { S.period = b.dataset.period; renderAlerts(); $(`[data-period="${S.period}"]`).focus(); }));
    $$('[data-alert]', dialog).forEach(c => c.addEventListener('change', () => { c.checked ? S.alerts.add(c.dataset.alert) : S.alerts.delete(c.dataset.alert); $('#dlg-access').innerHTML = alertsLine(); }));
    $('#close-dialog').addEventListener('click', () => dialog.close());
  }
  dialog.addEventListener('cancel', e => { if (dialogKind === 'opendata' && !S.docs.size || dialogKind === 'fraud' && !S.checks.size) e.preventDefault(); });
  dialog.addEventListener('close', () => { if (S.phase === 'config') { render(); $(`[data-setup="${dialogKind}"]`)?.focus(); } });

  /* ---------- 2 · Customer journey ---------- */
  function move(delta) {
    const steps = journeySteps(), i = steps.findIndex(s => s.key === S.step) + delta;
    if (i >= steps.length) return setPhase('outcome');
    if (i < 0) return setPhase('config');
    S.step = steps[i].key; render();
  }
  function renderJourney() {
    const steps = journeySteps(); let i = steps.findIndex(s => s.key === S.step); if (i < 0) { i = 0; S.step = steps[0].key; }
    const cur = steps[i], d = SCREENS[cur.key](), groups = [];
    steps.forEach((s, n) => { const g = groups[groups.length - 1]; g && g.mod === s.mod ? g.items.push(n) : groups.push({ mod: s.mod, items: [n] }); });
    const blocked = d.choose && !S.choice[d.choose], lender = cur.mod === 'lender' ? 'is-lender' : '';   // pantallas del financiador, en azul
    main.innerHTML = `<h1 class="sr">Customer journey</h1><div class="track" role="img" aria-label="${t(`Paso ${i + 1} de ${steps.length}: ${modName(cur.mod)}`, `Step ${i + 1} of ${steps.length}: ${modName(cur.mod)}`)}">${groups.map(g => `<div class="track-group ${g.items.includes(i) ? 'is-current' : ''} ${g.mod === 'lender' ? 'is-lender' : ''}" style="flex-grow:${Math.max(g.items.length, 1.6)}"><div class="track-bars">${g.items.map(n => `<i class="${n <= i ? 'is-done' : ''}"></i>`).join('')}</div><div class="track-label">${modName(g.mod)}</div></div>`).join('')}</div>
      <div class="journey"><div class="phone-wrap"><div class="phone ${lender}"><div class="phone-notch"></div><div class="phone-screen" tabindex="-1">${d.screen}</div></div></div>
      <article class="context ${lender}"><div class="context-body"><div class="context-mod"><span>${ICON[cur.mod]}</span>${modName(cur.mod)}</div><h2>${d.title}</h2><p>${d.text}</p>${d.list ? `<ul>${d.list.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${d.detail ? `<p class="context-detail">${d.detail}</p>` : ''}</div>
      <div class="nav"><button class="secondary" type="button" id="prev">${i ? t('Anterior', 'Back') : t('Volver a configuración', 'Back to configuration')}</button><button class="primary" type="button" id="next" ${blocked ? 'disabled' : ''}>${i === steps.length - 1 ? t('Ver outcome', 'View outcome') : t('Siguiente', 'Next')}</button></div></article></div>`;
    $('#prev').addEventListener('click', () => move(-1)); $('#next').addEventListener('click', () => move(1));
    $$('[data-next]').forEach(b => b.addEventListener('click', () => move(1)));
    $$('[data-choice],[data-set]').forEach(b => b.addEventListener('click', () => { const [g, v] = (b.dataset.choice || b.dataset.set).split(':'); S.choice[g] = v; move(1); }));
    $$('[data-shot]').forEach(b => b.addEventListener('click', () => { S.photos[b.dataset.shot] = true; render(); $(`[data-shot="${b.dataset.shot}"]`).focus(); }));
    $$('[data-upload]').forEach(b => b.addEventListener('click', () => { S.uploads.add(b.dataset.upload); render(); ($('.upload:not(.is-done)') || $('.phone-primary')).focus(); }));
    $$('[data-answer]').forEach(f => f.addEventListener('input', () => { S.answers[f.dataset.answer] = f.tagName === 'SELECT' ? +f.value : f.value.trim(); }));
  }

  /* ---------- 3 · Outcome ---------- */
  function renderOutcome() {
    const mods = active(); if (!mods.includes(S.result)) S.result = mods[0];
    const r = RESULTS[S.result]();
    /* El outcome sale del camino seguido en el journey; lo que aún no se ha elegido, con la opción recomendada */
    const path = [needsPublicData() && [PROCESS_NAME()[isManual() ? 'manual' : 'auto'], S.choice.process], S.on.id && [ID_NAME()[idMethod()], S.choice.id]].filter(Boolean), pending = path.some(([, chosen]) => !chosen);
    main.innerHTML = `<div class="head"><div><h1>${t('Qué recibe el financiador', 'What the lender receives')}</h1><p>${!path.length ? t('Es el resultado de los módulos que has activado.', 'This is the result of the modules you have switched on.') : pending ? t('Aún no has completado el recorrido. Lo que falta sale con la opción recomendada.', 'You have not completed the journey yet. What is missing uses the recommended option.') : t('Es el resultado del camino que has seguido en el customer journey.', 'This is the result of the path you followed in the customer journey.')}</p></div></div>
      ${path.length ? `<div class="paths"><span class="paths-label">${t('Camino', 'Path')}</span>${path.map(([name, chosen]) => `<span class="step ${chosen ? '' : 'is-pending'}">${name}${chosen ? '' : ` · ${t('recomendado', 'recommended')}`}</span>`).join('')}<button class="link" type="button" id="redo">${pending ? t('Hacer el recorrido', 'Take the journey') : t('Probar otro camino', 'Try another path')}</button></div>` : ''}
      <div class="outcome"><div class="results">${mods.map(m => { const x = RESULTS[m](); return `<button class="result" type="button" aria-pressed="${m === S.result}" data-result="${m}"><span class="module-icon">${ICON[m]}</span><span><strong>${shortName(m)}</strong><span class="${x.alert ? 'is-alert' : ''}">${x.summary}</span></span></button>`; }).join('')}</div>
      <section class="detail" aria-live="polite"><div class="detail-head"><div><h2>${r.title}</h2><p>${r.text}</p></div>${r.json ? `<div class="segmented" role="group" aria-label="${t('Formato', 'Format')}"><button type="button" aria-pressed="${!S.json}" data-json="0">${t('Vista', 'View')}</button><button type="button" aria-pressed="${S.json}" data-json="1">JSON</button></div>` : ''}</div>${S.json && r.json ? `<pre tabindex="0">${esc(JSON.stringify({ [JSON_KEY[S.result]]: r.json }, null, 2))}</pre>` : r.html}</section></div>
      <p class="foot">${t('Datos ficticios. La estructura del JSON es ilustrativa.', 'Fictitious data. The JSON structure is illustrative.')}</p>`;
    const again = sel => { render(); $(sel)?.focus(); };
    $('#redo')?.addEventListener('click', () => { if (!pending) restartJourney(); setPhase('journey'); });
    $$('[data-result]').forEach(b => b.addEventListener('click', () => { S.result = b.dataset.result; again(`[data-result="${S.result}"]`); if (innerWidth <= 920) $('.detail').scrollIntoView({ block: 'start' }); }));
    $$('[data-json]').forEach(b => b.addEventListener('click', () => { S.json = b.dataset.json === '1'; again(`[data-json="${b.dataset.json}"]`); }));
  }

  /* ---------- Marco ---------- */
  function setPhase(p) { S.phase = p; S.notice = ''; if (p === 'journey') S.step = 'start'; render(); scrollTo(0, 0); }
  function render() {
    document.documentElement.lang = lang;
    document.title = t('Financiación · Demo interactiva Belender', 'Financing · Belender interactive demo');
    $('#reset').innerHTML = `<span class="long">${t('Empezar de nuevo', 'Start again')}</span><span class="short">${t('Reiniciar', 'Restart')}</span>`; $('#lang').value = lang; $('#lang').setAttribute('aria-label', t('Idioma', 'Language'));
    $('#phases').setAttribute('aria-label', t('Fases de la demo', 'Demo phases'));
    $('#phases').innerHTML = [['config', t('Configuración', 'Configuration')], ['journey', 'Customer journey'], ['outcome', 'Outcome']].map(([k, n], i) => `<button class="phase" type="button" data-phase="${k}" ${S.phase === k ? 'aria-current="step"' : ''} ${k !== 'config' && !active().length ? 'disabled' : ''}><b>${i + 1}</b>${n}</button>`).join('');
    $$('[data-phase]').forEach(b => b.addEventListener('click', () => setPhase(b.dataset.phase)));
    ({ config: renderConfig, journey: renderJourney, outcome: renderOutcome })[S.phase]();
    syncUrl();
  }
  $('#lang').addEventListener('change', e => { lang = e.target.value; S.notice = ''; render(); });
  $('#reset').addEventListener('click', () => { restartJourney(); setPhase('config'); });
  document.addEventListener('keydown', e => {
    if (S.phase !== 'journey' || e.target.matches('input,select,textarea')) return;
    if (e.key === 'ArrowLeft') $('#prev').click();
    if (e.key === 'ArrowRight' && !$('#next').disabled) $('#next').click();
  });
  render();
})();
