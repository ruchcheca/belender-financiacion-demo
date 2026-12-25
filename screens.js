/* Journey del cliente: qué pantallas salen con cada configuración y qué muestra cada una. */
const ART = {
  front: '<svg viewBox="0 0 260 104" aria-hidden="true"><rect width="260" height="104" fill="#e4efdb"/><rect x="16" y="20" width="54" height="66" rx="6" fill="#b9d0a8"/><circle cx="43" cy="44" r="12" fill="#f4f9ef"/><path d="M22 86c2-20 40-20 42 0z" fill="#f4f9ef"/><g fill="#86a571"><rect x="86" y="22" width="96" height="8" rx="4"/><rect x="86" y="40" width="110" height="6" rx="3"/><rect x="86" y="54" width="84" height="6" rx="3"/></g><rect x="208" y="20" width="36" height="26" rx="5" fill="#d8b45c"/></svg>',
  back: '<svg viewBox="0 0 260 104" aria-hidden="true"><rect width="260" height="104" fill="#e4efdb"/><g fill="#86a571"><rect x="16" y="12" width="112" height="6" rx="3"/><rect x="16" y="25" width="82" height="6" rx="3"/></g><g fill="#4d6b3c"><rect x="16" y="42" width="228" height="6" rx="1"/><rect x="16" y="53" width="228" height="6" rx="1"/><rect x="16" y="64" width="160" height="6" rx="1"/></g></svg>',
  chip: '<svg viewBox="0 0 200 170" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="wave" d="M70 52a42 42 0 0 1 60 0"/><path class="wave" d="M58 38a60 60 0 0 1 84 0"/><rect x="66" y="62" width="68" height="100" rx="12" fill="#fff"/><rect x="38" y="84" width="124" height="60" rx="9" fill="#e4efdb"/><rect x="50" y="98" width="26" height="20" rx="4" fill="#d8b45c" stroke="none"/><path d="M90 102h56M90 116h40"/></svg>',
  selfie: '<svg viewBox="0 0 200 180" fill="none" aria-hidden="true"><ellipse cx="100" cy="90" rx="62" ry="80" fill="#26332a" stroke="#9bc77b" stroke-width="4" stroke-dasharray="10 8"/><circle cx="100" cy="76" r="26" fill="#9bc77b"/><path d="M60 140c8-36 72-36 80 0-10 14-24 24-40 24s-30-10-40-24z" fill="#9bc77b"/></svg>',
  hologram: '<svg class="tilt" viewBox="0 0 260 150" aria-hidden="true"><defs><linearGradient id="holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9bc77b"/><stop offset=".5" stop-color="#d8b45c"/><stop offset="1" stop-color="#86b8d8"/></linearGradient></defs><rect x="14" y="14" width="232" height="122" rx="12" fill="#e4efdb" stroke="#b9d0a8" stroke-width="2"/><rect x="30" y="32" width="54" height="66" rx="6" fill="#b9d0a8"/><circle cx="57" cy="56" r="12" fill="#f4f9ef"/><path d="M36 98c2-20 40-20 42 0z" fill="#f4f9ef"/><g fill="#86a571"><rect x="100" y="36" width="96" height="8" rx="4"/><rect x="100" y="54" width="110" height="6" rx="3"/><rect x="100" y="68" width="84" height="6" rx="3"/></g><circle class="holo" cx="206" cy="104" r="20" fill="url(#holo)"/></svg>',
  contract: '<svg viewBox="0 0 120 140" style="width:104px" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8h58l26 26v98H18z" fill="#fff"/><path d="M76 8v26h26M34 52h50M34 68h50M34 84h32"/><path d="M34 114c12-14 18 6 30-4s16 6 26-6"/></svg>'
};
const qr = () => {
  const finder = (x, y, ox, oy) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7 ? (x === ox || x === ox + 6 || y === oy || y === oy + 6 || (x >= ox + 2 && x <= ox + 4 && y >= oy + 2 && y <= oy + 4)) : null;
  let s = '';
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    const f = [finder(x, y, 0, 0), finder(x, y, 14, 0), finder(x, y, 0, 14)].find(v => v !== null);
    if (f !== undefined ? f : (x * 7 + y * 11 + x * y * 3) % 9 < 4) s += `<rect x="${x}" y="${y}" width="1.03" height="1.03"/>`;
  }
  return `<svg class="qr" viewBox="-1 -1 23 23" fill="#172018" role="img" aria-label="${t('Código QR ilustrativo', 'Illustrative QR code')}">${s}</svg>`;
};

/* ---------- Orden de las pantallas ---------- */
function journeySteps() {
  const o = S.on, list = [{ key: 'start', mod: 'lender' }];
  const add = (mod, ...keys) => keys.forEach(key => list.push({ key, mod }));
  if (needsPublicData()) add('process', 'process');
  if (o.kyc || o.opendata || o.sign) add('consent', 'consent');
  if (needsPublicData() && !isManual()) add('access', 'accessData', ...accesses());   // un código por administración
  if (o.kyc) add('kyc', 'kycForm');
  if (o.opendata) add('opendata', isManual() ? 'upload' : 'documents');
  if (o.id) {                                        // toda la identificación, con el préstamo ya concedido
    add('lender', 'approved'); add('id', 'idChoose');
    if (idMethod() === 'wallet') add('id', 'walletOpen', 'walletShare');
    /* Primero el NFC. Con chip: anverso y reverso. Sin chip: anverso, reverso, holograma, selfie, OTP y revisión del agente. */
    else { add('id', 'chip', 'front', 'back'); if (idMethod() === 'agent') add('id', 'hologram', 'selfie', 'otp', 'agent'); }
    add('id', 'idDone');
  }
  if (o.sign) add('sign', 'signature');
  add('lender', 'end');
  return list;
}

/* ---------- Piezas ---------- */
const field = (label, attrs = '', hint = '') => `<label class="field ${hint ? 'is-auto' : ''}"><small>${label}${hint ? `<b>${hint}</b>` : ''}</small><input autocomplete="off" ${attrs}></label>`;
const head = (kicker, title, sub) => `${kicker ? `<p class="screen-kicker">${kicker}</p>` : ''}<h2 class="screen-title">${title}</h2>${sub ? `<p class="screen-sub">${sub}</p>` : ''}`;
const cta = label => `<button class="phone-primary" type="button" data-next>${label}</button>`;   // siempre activo: la demo avanza sin rellenar ni marcar nada
const isPicked = (group, val) => S.choice[group] === val || (val === 'chip' && S.choice[group] === 'agent');
const choice = (group, val, icon, title, sub, badge) => `<button class="choice ${isPicked(group, val) ? 'is-picked' : ''}" type="button" data-choice="${group}:${val}"><span class="choice-icon">${ICON[icon]}</span><span><strong>${title}</strong><span>${sub}</span>${badge ? `<em>${badge}</em>` : ''}</span></button>`;
const success = (title, sub, label) => `<div class="success"><div class="success-icon" aria-hidden="true">✓</div><h2 class="screen-title">${title}</h2><p class="screen-sub">${sub}</p></div>${cta(label)}`;
const doneList = items => `<ul class="progress-list">${items.map(([a, b], i) => `<li><div>${a}${b ? `<span>${b}</span>` : ''}</div><i class="tick" style="--i:${i}">✓</i></li>`).join('')}</ul>`;
const go = () => t('Continuar', 'Continue');
const shot = k => `<div class="shots"><button class="shot ${S.photos[k] ? 'is-taken' : ''}" type="button" data-shot="${k}">${ART[k]}<span>${k === 'front' ? t('Anverso', 'Front') : t('Reverso', 'Back')}${S.photos[k] ? ' ✓' : ''}</span></button></div>` + cta(go());   // en la demo se puede seguir sin capturar
const until = () => { const d = new Date(); d.setFullYear(d.getFullYear() + 5); return d.toLocaleDateString(locale(), { month: 'long', year: 'numeric' }); };

/* Un código por administración: accesses() decide cuáles */
const codeScreen = who => {
  const all = accesses(), n = all.length, i = all.indexOf(who) + 1, sms = accessMethod() === 'sms', name = ACCESS()[who];
  return {
    screen: head(n > 1 ? t(`Código ${i} de ${n}`, `Code ${i} of ${n}`) : sms ? 'SMS' : 'Cl@ve', t(`Acceso a ${name}`, `Access to ${name}`), i > 1 ? t('Te hemos enviado otro código al móvil.', 'We have sent another code to your phone.') : t('Te acabamos de enviar un código al móvil.', 'We have just sent a code to your phone.')) +
      field(t('Código de acceso', 'Access code'), 'inputmode="numeric" maxlength="8" placeholder="••••••"') + `<p class="note">${t('En esta demo cualquier código vale y no se envía ningún SMS.', 'In this demo any code works and no SMS is sent.')}</p>` + cta(t('Validar código', 'Validate code')),
    title: t(`Acceso a la ${name}`, `Access to ${who === 'aeat' ? 'the ' : ''}${name}`),
    text: sms ? t('Todo lo que pides está en la Seguridad Social, así que basta con un código por SMS.', 'Everything you ask for is held by Social Security, so one SMS code is enough.')
      : n === 1 ? t('Nada de lo que pides está en la Seguridad Social, así que basta con este código.', 'Nothing you ask for is held by Social Security, so this code is enough.')
      : i === 1 ? t('Cada administración envía su propio código. El primero da acceso a la Seguridad Social.', 'Each administration sends its own code. The first one gives access to Social Security.')
      : t('Hace falta un segundo código porque pides información que no está en la Seguridad Social.', 'A second code is needed because you ask for information that Social Security does not hold.'),
    list: [t('El cliente no elige el acceso: lo decide el sistema según lo que has configurado.', 'The customer does not choose the access: the system decides based on your configuration.'), t('No vuelve a escribir sus datos: solo el código.', 'They do not re-enter their details: only the code.')],
    detail: t('El código autoriza esta consulta concreta. No da acceso a consultas futuras.', 'The code authorises this specific query. It does not allow future ones.')
  };
};

/* ---------- Pantallas: screen = móvil; title, text, list, detail = explicación de la derecha ---------- */
const SCREENS = {
  start: () => ({
    screen: head('', t('Solicita tu préstamo', 'Apply for your loan'), t('Elige el importe y el plazo de financiación.', 'Choose the loan amount and term.')) + `<div class="boxes"><div class="box"><small>${t('Importe', 'Amount')}</small><strong>${t('10.000 €', '€10,000')}</strong></div><div class="box"><small>${t('Plazo', 'Term')}</small><strong>${t('48 meses', '48 months')}</strong></div></div>` + cta(t('Solicitar préstamo', 'Apply for loan')),
    title: t('El cliente empieza en tu canal', 'The customer starts in your channel'),
    text: t('La solicitud nace en la web o la app del financiador. A partir de aquí, el recorrido se adapta a los módulos que has activado.', 'The application starts on the lender’s website or app. From here, the journey adapts to the modules you have switched on.')
  }),

  /* Automático (Belender trae la información) o manual (la aporta el cliente) */
  process: () => {
    const form = S.on.kyc, docs = S.on.opendata, n = accesses().length;
    return {
      choose: 'process',
      screen: head('', t('¿Cómo quieres continuar?', 'How would you like to continue?'), t('Necesitamos información para estudiar tu solicitud.', 'We need some information to assess your application.')) + '<div class="choices">' +
        choice('process', 'auto', 'auto', t('Proceso automático', 'Automatic process'), form && docs ? t('Rellenamos el formulario y reunimos tus documentos por ti', 'We fill in the form and gather your documents for you') : form ? t('Rellenamos el formulario por ti', 'We fill in the form for you') : t('Reunimos tus documentos por ti', 'We gather your documents for you'), t('Recomendado', 'Recommended')) +
        choice('process', 'manual', 'manual', t('Proceso manual', 'Manual process'), form && docs ? t('Rellenas el formulario y subes tus documentos', 'You fill in the form and upload your documents') : form ? t('Rellenas tú el formulario', 'You fill in the form yourself') : t('Subes tú los documentos', 'You upload the documents yourself')) + '</div>',
      title: t('Proceso automático o manual', 'Automatic or manual process'),
      text: t('El cliente decide si Belender trae su información de las administraciones o si la aporta él.', 'The customer decides whether Belender brings their information from public administrations or they provide it themselves.'),
      list: [t(`<strong>Automático:</strong> da sus datos de acceso y ${n > 1 ? n + ' códigos' : 'un código'}. Belender ${form && docs ? 'rellena lo que consta en las administraciones y descarga los documentos' : form ? 'rellena lo que consta en las administraciones' : 'descarga los documentos'}.`, `<strong>Automatic:</strong> they give their access details and ${n > 1 ? n + ' codes' : 'one code'}. Belender ${form && docs ? 'fills in what the administrations hold and downloads the documents' : form ? 'fills in what the administrations hold' : 'downloads the documents'}.`),
        form && docs ? t('<strong>Manual:</strong> rellena el formulario desde cero y sube cada documento.', '<strong>Manual:</strong> they fill in the form from scratch and upload each document.') : form ? t('<strong>Manual:</strong> rellena el formulario desde cero.', '<strong>Manual:</strong> they fill in the form from scratch.') : t('<strong>Manual:</strong> sube cada documento.', '<strong>Manual:</strong> they upload each document.')],
      detail: docs ? t('En el outcome, cada documento indica si viene de una fuente fiable o de una subida manual.', 'In the outcome, each document shows whether it comes from a trusted source or a manual upload.') : ''
    };
  },

  /* Identificación */
  idChoose: () => ({
    choose: 'id',
    screen: head('', t('Identifícate', 'Identify yourself'), t('Elige cómo quieres acreditar quién eres.', 'Choose how to prove who you are.')) + '<div class="choices">' + choice('id', 'wallet', 'wallet', 'EUDI Wallet', t('Comparte tu identidad desde tu cartera digital', 'Share your identity from your digital wallet'), t('Recomendado', 'Recommended')) + choice('id', 'chip', 'camera', t('Capturar documento de identidad', 'Capture ID document'), t('Con tu DNI y la cámara del móvil', 'With your ID card and your phone’s camera')) + '</div>',
    title: t('Dos formas de identificarse', 'Two ways to identify'),
    text: t('El cliente elige entre compartir su identidad digital europea o capturar su documento. El resto del recorrido es el mismo.', 'The customer chooses between sharing their European digital identity or capturing their document. The rest of the journey is the same.')
  }),
  walletOpen: () => ({
    screen: head('EUDI Wallet', t('Abre tu wallet', 'Open your wallet'), t('Te pediremos permiso para leer tu identidad.', 'We will ask your permission to read your identity.')) + qr() + `<p class="note center">${t('Si tu wallet está en otro móvil, escanea este código.', 'If your wallet is on another phone, scan this code.')}</p>` + cta(t('Abrir wallet en este móvil', 'Open wallet on this phone')),
    title: t('Conexión con el wallet', 'Connecting to the wallet'),
    text: t('El cliente abre el wallet en el mismo móvil. Si lo tiene en otro dispositivo, escanea el QR.', 'The customer opens the wallet on the same phone. If it is on another device, they scan the QR code.')
  }),
  walletShare: () => ({
    screen: head('EUDI Wallet', t('Comparte tus datos', 'Share your data'), t('El financiador solicita estos datos de tu identidad.', 'The lender is requesting this identity data.')) + `<ul class="attr-list">${[[t('Nombre', 'First name'), 'Lucía'], [t('Apellidos', 'Surname'), 'Martín Soler'], [t('Nacimiento', 'Date of birth'), '14/03/1991'], [t('Nacionalidad', 'Nationality'), t('Española', 'Spanish')], ['DNI', '00000000T']].map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul><p class="note">${t('Confirmas con el PIN o la biometría de tu móvil.', 'You confirm with your phone’s PIN or biometrics.')}</p>` + cta(t('Compartir', 'Share')),
    title: t('Lectura del PID', 'Reading the PID'),
    text: t('El cliente ve qué datos se piden y autoriza el envío. Belender valida la firma del PID y que el emisor sea de confianza.', 'The customer sees which data is requested and authorises it. Belender validates the PID’s signature and that its issuer is trusted.'),
    detail: t('Al recibir el <strong>PID</strong>, el cliente queda identificado. No hace falta foto del documento ni selfie.', 'Once the <strong>PID</strong> is received, the customer is identified. No document photo or selfie is needed.')
  }),
  chip: () => ({
    screen: head(t('Documento de identidad', 'ID document'), t('Acerca el DNI al móvil', 'Hold your ID card to the phone'), t('Apóyalo en la parte trasera y no lo muevas.', 'Place it against the back and keep it still.')) + `<div class="art">${ART.chip}</div><button class="phone-primary" type="button" data-set="id:chip">${t('Leer chip', 'Read chip')}</button><button class="phone-link" type="button" data-set="id:agent">${t('No puedo leer el chip', 'I can’t read the chip')}</button>`,
    title: t('Primero, el chip por NFC', 'First, the chip via NFC'),
    text: t('El chip devuelve los datos y la foto firmados por el emisor del documento. Según se pueda leer o no, cambian los pasos siguientes.', 'The chip returns data and a photo signed by the document issuer. The next steps depend on whether it can be read.'),
    list: [t('<strong>Si se lee:</strong> anverso y reverso.', '<strong>If it can be read:</strong> front and back.'), t('<strong>Si no se lee:</strong> anverso, reverso, holograma, selfie y un código por SMS. Después lo revisa un agente.', '<strong>If it cannot be read:</strong> front, back, hologram, selfie and an SMS code. An agent then reviews it.')],
    detail: t('<strong>La opción del chip solo se muestra en dos casos:</strong> dentro de tu app, con un SDK que integras, o en la web desde un iPhone. En los demás, el cliente pasa directamente a capturar el documento con la cámara.', '<strong>The chip option is only shown in two cases:</strong> inside your app, with an SDK that you integrate, or on the web from an iPhone. In all other cases, the customer goes straight to capturing the document with the camera.')
  }),
  front: () => ({
    screen: head(t('Documento de identidad', 'ID document'), t('Captura del anverso', 'Front capture'), t('Centra la cara de delante del DNI en el recuadro y espera a que se capture.', 'Centre the front of your ID card in the frame and wait for it to be captured.')) + shot('front'),
    title: t('Captura del anverso', 'Capturing the front'),
    text: idMethod() === 'agent' ? t('Se extraen los datos impresos y se comprueba que el documento es auténtico.', 'The printed data is extracted and the document is checked for authenticity.') : t('Se extraen los datos impresos y se comparan con los que ha devuelto el chip.', 'The printed data is extracted and compared with the data returned by the chip.')
  }),
  back: () => ({
    screen: head(t('Documento de identidad', 'ID document'), t('Captura del reverso', 'Back capture'), t('Ahora, centra la cara de detrás en el recuadro y espera.', 'Now centre the back in the frame and wait.')) + shot('back'),
    title: t('Captura del reverso', 'Capturing the back'),
    text: idMethod() === 'agent' ? t('Con las dos caras se completan los datos del documento y su comprobación.', 'With both sides, the document data and its check are complete.') : t('Con las dos caras y el chip leído, la identificación está completa.', 'With both sides and the chip read, the identification is complete.')
  }),
  hologram: () => ({
    screen: head(t('Documento de identidad', 'ID document'), t('Mueve el DNI', 'Move your ID card'), t('Inclínalo despacio delante de la cámara para que se vea el holograma.', 'Tilt it slowly in front of the camera so the hologram shows.')) + `<div class="art">${ART.hologram}</div>` + cta(t('Grabar', 'Record')),
    title: t('Lectura del holograma', 'Reading the hologram'),
    text: t('Sin chip, el movimiento del holograma ayuda a comprobar que el documento es original y no una fotocopia o una imagen en una pantalla.', 'Without the chip, the moving hologram helps check that the document is original and not a photocopy or an image on a screen.')
  }),
  selfie: () => ({
    screen: head(t('Prueba de vida', 'Liveness check'), t('Ahora, un selfie', 'Now, a selfie'), t('Coloca la cara dentro del óvalo.', 'Place your face inside the oval.')) + `<div class="art art--dark">${ART.selfie}</div><div class="legal"><label><input type="checkbox"><span>${t('Consiento el tratamiento de mi imagen para verificar mi identidad.', 'I consent to my image being processed to verify my identity.')}</span></label></div>` + cta(t('Hacer selfie', 'Take selfie')),
    title: t('Comparación facial y prueba de vida', 'Face match and liveness'),
    text: t('El selfie se compara con la foto impresa en el documento y se comprueba que hay una persona real delante de la cámara.', 'The selfie is compared with the photo printed on the document, and it is checked that a real person is in front of the camera.')
  }),
  otp: () => ({
    screen: head(t('Verificación', 'Verification'), t('Introduce el código', 'Enter the code'), t('Te lo acabamos de enviar por SMS.', 'We have just sent it by SMS.')) + field(t('Código', 'Code'), 'inputmode="numeric" maxlength="8" placeholder="••••••"') + `<p class="note">${t('En esta demo cualquier código vale y no se envía ningún SMS.', 'In this demo any code works and no SMS is sent.')}</p>` + cta(t('Validar código', 'Validate code')),
    title: t('Código de un solo uso', 'One-time code'),
    text: t('Para cerrar la identificación sin chip, el cliente introduce un código que recibe en su móvil.', 'To complete identification without the chip, the customer enters a code sent to their phone.')
  }),
  agent: () => ({
    screen: head(t('Revisión', 'Review'), t('Estamos revisando tu identidad', 'We are reviewing your identity'), t('Un agente comprueba tu documento y tu selfie.', 'An agent is checking your document and selfie.')) + doneList([[t('Documento auténtico', 'Document is authentic')], [t('Holograma', 'Hologram')], [t('Coincidencia facial', 'Face match')], [t('Código verificado', 'Code verified')], [t('Validación del agente', 'Agent validation')]]) + cta(go()),
    title: t('Revisión de un agente', 'Agent review'),
    text: t('Sin la lectura del chip, una persona valida la identificación antes de darla por buena.', 'Without the chip reading, a person validates the identification before it is accepted.')
  }),
  idDone: () => ({
    screen: success(t('Identidad verificada', 'Identity verified'), S.on.sign ? t('Hemos emitido un certificado digital a tu nombre para que firmes el contrato.', 'We have issued a digital certificate in your name so you can sign the contract.') : t('Ya sabemos que eres tú, Lucía.', 'We know it’s you, Lucía.'), S.on.sign ? t('Ver contrato', 'View contract') : go()),
    title: S.on.sign ? t('La identidad abre la puerta al certificado', 'Identity makes the certificate possible') : t('Identidad verificada', 'Identity verified'),
    text: S.on.sign ? t('Con esta verificación se emite el certificado digital a nombre del cliente. Con él firma el contrato.', 'This verification is used to issue the digital certificate in the customer’s name. They use it to sign the contract.') : t('El resultado y sus evidencias quedan listos para entregarse al financiador.', 'The result and its evidence are ready to be delivered to the lender.')
  }),

  /* Autorizaciones */
  consent: () => {
    const rows = [
      needsPublicData() && !isManual() && t('Autorizo la consulta de mis datos en las Administraciones Públicas.', 'I authorise my data held by public administrations to be consulted.'),
      S.on.monitor && t('Autorizo la emisión de un certificado digital a mi nombre.', 'I authorise a digital certificate to be issued in my name.'),
      S.on.monitor && t('Autorizo a Belender a usar un poder durante 5 años para actualizar mis datos. Confirmaré cada actualización.', 'I authorise Belender to use a power of attorney for 5 years to update my data. I will confirm each update.'),
      t('Autorizo el envío de mis datos al financiador.', 'I authorise my data to be sent to the lender.')
    ].filter(Boolean);
    return {
      screen: head('', t('Revisa tus autorizaciones', 'Review your authorisations'), t('Necesitamos tu permiso para continuar.', 'We need your permission to continue.')) + `<div class="legal">${rows.map(x => `<label><input type="checkbox"><span>${x}</span></label>`).join('')}</div>` + cta(t('Autorizar y continuar', 'Authorise and continue')),
      title: t('Una sola pantalla de autorizaciones', 'A single authorisation screen'),
      text: t('Solo se piden los permisos que necesitan los módulos activos. Si desactivas un módulo, su autorización desaparece.', 'Only the permissions required by the active modules are requested. If you switch a module off, its authorisation disappears.')
    };
  },

  /* Datos de acceso: SMS (solo Seguridad Social) o Cl@ve. Después, un código por administración (ss, aeat) */
  accessData: () => {
    const sms = accessMethod() === 'sms', n = accesses().length;
    return {
      screen: head(sms ? 'SMS' : 'Cl@ve', t('Tus datos de acceso', 'Your access details'), n > 1 ? t(`Los usamos para enviarte ${n} códigos.`, `We use them to send you ${n} codes.`) : t('Los usamos para enviarte un código.', 'We use them to send you a code.')) +
        field('DNI', 'value="00000000T" maxlength="9"') +
        (sms ? field(t('Fecha de nacimiento', 'Date of birth'), 'value="14/03/1991" inputmode="numeric" maxlength="10"') + field(t('Teléfono móvil', 'Mobile phone'), 'value="600 000 000" inputmode="tel" maxlength="15"')
          : field(t('Fecha de caducidad del DNI', 'ID card expiry date'), 'value="20/05/2031" inputmode="numeric" maxlength="10"') + `<p class="note">${t('Está en el anverso de tu DNI, como «Validez».', 'It is on the front of your ID card, as “Validez”.')}</p>`) +
        cta(t('Enviar código', 'Send code')),
      title: sms ? t('DNI, fecha de nacimiento y teléfono', 'ID number, date of birth and phone') : t('DNI y fecha de caducidad', 'ID number and expiry date'),
      text: sms ? t('Todo lo que pides está en la Seguridad Social. Para acceder por SMS bastan estos tres datos.', 'Everything you ask for is held by Social Security. These three details are enough for SMS access.')
        : t('Pides información que no está solo en la Seguridad Social, así que el acceso es con Cl@ve. Bastan estos dos datos.', 'You ask for information held outside Social Security, so access is with Cl@ve. These two details are enough.'),
      detail: t('El sistema decide qué datos pide según las preguntas y los documentos que has configurado.', 'The system decides which details to request based on the questions and documents you have configured.')
    };
  },
  ss: () => codeScreen('ss'),
  aeat: () => codeScreen('aeat'),

  kycForm: () => {
    const manual = isManual(), rows = formRows(), auto = rows.filter(r => r.source), own = rows.filter(r => !r.source);
    const picked = r => manual ? S.answers[r.key] : S.answers[r.key] || 0;   // en el manual, los desplegables salen sin elegir
    const ask = r => r.opts ? `<label class="field"><small>${esc(r.label)}</small><select data-answer="${r.key}">${manual ? `<option value="" disabled ${picked(r) === undefined ? 'selected' : ''}>${t('Elige una opción', 'Choose an option')}</option>` : ''}${r.opts.map((o, i) => `<option value="${i}" ${picked(r) === i ? 'selected' : ''}>${o}</option>`).join('')}</select></label>` : field(esc(r.label), `data-answer="${r.key}" value="${esc(S.answers[r.key] || '')}"`);
    if (manual) return {
      screen: head(FORMS[S.form]().name, t('Rellena tus datos', 'Fill in your details'), t('Contesta a todas las preguntas.', 'Answer all the questions.')) + own.map(ask).join('') + cta(t('Enviar formulario', 'Submit form')),
      title: t('El cliente rellena el formulario', 'The customer fills in the form'),
      text: t(`El formulario sale vacío y el cliente contesta las ${rows.length} preguntas. Recibes todas las respuestas como declaradas.`, `The form is empty and the customer answers all ${rows.length} questions. You receive every answer as declared.`),
      detail: t(`En el proceso automático, ${autoFields().length} de estas respuestas salen ya rellenadas con datos oficiales.`, `In the automatic process, ${autoFields().length} of these answers are already filled in with official data.`)
    };
    return {
      screen: head(FORMS[S.form]().name, t('Revisa y valida tus datos', 'Review and validate your data'), auto.length ? t('Ya hemos rellenado lo que consta en las AAPP.', 'We have filled in what public administrations already hold.') : '') +
        auto.map(r => field(esc(r.label), `value="${esc(r.value)}" readonly`, r.source)).join('') +
        (own.length ? `<p class="form-head">${t('Completa lo que falta', 'Complete what is missing')}</p>` + own.map(ask).join('') : '') +
        cta(t('Validar mis datos', 'Validate my data')),
      title: rows.length ? t(`${auto.length} de ${rows.length} respuestas ya rellenadas`, `${auto.length} of ${rows.length} answers already filled in`) : t('Formulario sin preguntas', 'Form without questions'),
      text: t('El cliente revisa los datos oficiales, contesta lo que ninguna administración sabe y valida el conjunto. Ese resultado validado es lo que recibes.', 'The customer reviews the official data, answers what no administration knows and validates the whole form. That validated result is what you receive.'),
      detail: t('Las preguntas son las que has definido en la configuración. Cada respuesta indica de dónde sale.', 'The questions are the ones you defined in the configuration. Each answer shows where it comes from.')
    };
  },

  /* Opendata */
  documents: () => ({
    screen: head('Opendata', t('Estamos reuniendo tus documentos', 'We are gathering your documents'), t('No tienes que hacer nada.', 'You do not need to do anything.')) + doneList(DOCS().map(([, n, s]) => [n, s])) + cta(go()),
    title: t('Extracción de documentos y datos', 'Retrieval of documents and data'),
    text: t('Belender descarga los documentos originales de cada administración con los accesos que el cliente ya ha autorizado y extrae sus datos. El cliente no introduce más códigos.', 'Belender downloads the original documents from each administration with the access the customer has already authorised and extracts their data. The customer does not enter any more codes.'),
    detail: t('En la entrega, estos documentos van marcados como <strong>fuente fiable</strong>.', 'In the deliverables, these documents are marked as <strong>trusted source</strong>.')
  }),
  upload: () => {
    const docs = DOCS();   // en la demo se puede seguir sin adjuntar nada
    return {
      screen: head(t('Documentos', 'Documents'), t('Sube tus documentos', 'Upload your documents'), t('Adjunta cada uno en PDF.', 'Attach each one as a PDF.')) +
        `<ul class="progress-list">${docs.map(([k, n, s]) => { const up = S.uploads.has(k); return `<li><div>${n}<span>${s}</span></div><button class="upload ${up ? 'is-done' : ''}" type="button" data-upload="${k}" aria-label="${up ? t('Subido', 'Uploaded') : t('Subir', 'Upload')}: ${n}">${up ? t('Subido ✓', 'Uploaded ✓') : t('Subir', 'Upload')}</button></li>`; }).join('')}</ul>` + cta(t('Enviar documentos', 'Submit documents')),
      title: t('El cliente sube los documentos', 'The customer uploads the documents'),
      text: t('El cliente busca y adjunta cada documento que has pedido. En esta demo no se sube ningún archivo.', 'The customer finds and attaches each document you asked for. In this demo no file is uploaded.'),
      detail: t('En la entrega, estos documentos van marcados como <strong>subida manual</strong>, porque no vienen directamente de la administración.', 'In the deliverables, these documents are marked as <strong>manual upload</strong>, because they do not come directly from the administration.')
    };
  },

  /* Decisión del financiador; después, la identificación completa y la firma */
  approved: () => ({
    screen: success(t('¡Préstamo concedido!', 'Loan approved!'), S.on.sign ? t('Solo falta verificar tu identidad y firmar el contrato.', 'All that’s left is verifying your identity and signing the contract.') : t('Solo falta verificar tu identidad.', 'All that’s left is verifying your identity.'), t('Verificar mi identidad', 'Verify my identity')),
    title: t('Tu decisión de riesgo', 'Your credit decision'),
    text: ['kyc', 'opendata', 'fraud'].some(m => S.on[m]) ? t('Con la información ya entregada, el financiador decide. Belender no interviene en esta decisión.', 'With the information already delivered, the lender decides. Belender plays no part in this decision.') : t('El financiador decide si concede el préstamo. Belender no interviene en esta decisión.', 'The lender decides whether to approve the loan. Belender plays no part in this decision.'),
    detail: t('Ahora el cliente se identifica. Es el paso más incómodo y más caro, así que solo llegan a él los clientes con el préstamo concedido.', 'Now the customer identifies themselves. It is the most demanding and most expensive step, so only customers with an approved loan reach it.')
  }),

  /* Firma */
  signature: () => ({
    screen: head(t('Formalización', 'Formalisation'), t('Firma el contrato', 'Sign the contract'), t('Léelo antes de firmar.', 'Read it before signing.')) + `<div class="art">${ART.contract}</div>` + field(t('Código de firma', 'Signing code'), 'inputmode="numeric" maxlength="8" placeholder="••••••"') + cta(t('Firmar contrato', 'Sign contract')),
    title: t('Firma con el certificado del cliente', 'Signing with the customer’s certificate'),
    text: t('El cliente revisa el contrato y lo firma con el certificado emitido a su nombre. Un código confirma que es él quien firma.', 'The customer reviews the contract and signs it with the certificate issued in their name. A code confirms that they are the one signing.')
  }),

  /* Cierre */
  end: () => ({
    screen: S.on.id && !S.on.sign ? success(t('Todo listo', 'All done'), t('Tu préstamo está concedido y tu identidad, verificada.', 'Your loan is approved and your identity is verified.'), t('Terminar', 'Finish'))
      : success(S.on.sign ? t('Préstamo formalizado', 'Loan formalised') : t('Solicitud enviada', 'Application sent'), S.on.sign ? t('Recibirás una copia del contrato firmado.', 'You will receive a copy of the signed contract.') : t('Te daremos una respuesta pronto.', 'We will give you an answer soon.'), t('Terminar', 'Finish')),
    title: t('Fin del recorrido', 'End of the journey'),
    text: t('El cliente ha terminado. Veamos qué recibe el financiador.', 'The customer has finished. Let’s see what the lender receives.')
  })
  /* Seguimiento no tiene pantallas: solo aparece en el outcome. */
};
