/* Journey del cliente: qué pantallas salen con cada configuración y qué muestra cada una. */
const ART = {
  front: '<svg viewBox="0 0 260 104" aria-hidden="true"><rect width="260" height="104" fill="#e4efdb"/><rect x="16" y="20" width="54" height="66" rx="6" fill="#b9d0a8"/><circle cx="43" cy="44" r="12" fill="#f4f9ef"/><path d="M22 86c2-20 40-20 42 0z" fill="#f4f9ef"/><g fill="#86a571"><rect x="86" y="22" width="96" height="8" rx="4"/><rect x="86" y="40" width="110" height="6" rx="3"/><rect x="86" y="54" width="84" height="6" rx="3"/></g><rect x="208" y="20" width="36" height="26" rx="5" fill="#d8b45c"/></svg>',
  back: '<svg viewBox="0 0 260 104" aria-hidden="true"><rect width="260" height="104" fill="#e4efdb"/><g fill="#86a571"><rect x="16" y="12" width="112" height="6" rx="3"/><rect x="16" y="25" width="82" height="6" rx="3"/></g><g fill="#4d6b3c"><rect x="16" y="42" width="228" height="6" rx="1"/><rect x="16" y="53" width="228" height="6" rx="1"/><rect x="16" y="64" width="160" height="6" rx="1"/></g></svg>',
  expiry: '<svg viewBox="0 0 260 104" aria-hidden="true"><rect width="260" height="104" rx="10" fill="#e4efdb"/><rect x="16" y="20" width="54" height="66" rx="6" fill="#b9d0a8"/><circle cx="43" cy="44" r="12" fill="#f4f9ef"/><path d="M22 86c2-20 40-20 42 0z" fill="#f4f9ef"/><g fill="#86a571"><rect x="86" y="22" width="96" height="8" rx="4"/><rect x="86" y="40" width="110" height="6" rx="3"/><rect x="86" y="70" width="44" height="6" rx="3"/></g><rect x="208" y="20" width="36" height="26" rx="5" fill="#d8b45c"/><rect x="142" y="60" width="102" height="28" rx="7" fill="#fff" stroke="#5e8f4a" stroke-width="2.5"/><rect x="152" y="71" width="82" height="6" rx="3" fill="#4a753a"/></svg>',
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
  const o = S.on, late = idLate(), list = [{ key: 'start', mod: 'lender' }];
  const add = (mod, ...keys) => keys.forEach(key => list.push({ key, mod }));
  if (o.id) {
    add('id', 'idChoose');
    if (!late) add('id', 'walletOpen', 'walletShare', 'idDone');
  }
  if (needsPublicData() || needsCertificate()) add('consent', 'consent');
  if (needsLogin()) {                                // un solo login para el formulario y los documentos
    if (late) add('access', 'accessData');           // con el wallet, este dato ya lo tenemos
    add('access', 'login');
  }
  if (o.kyc) add('kyc', 'kycForm');
  if (o.opendata) add('opendata', 'documents');
  if (o.sign || late) add('lender', 'approved');
  if (late) {
    /* Primero el NFC. Con chip: anverso y reverso. Sin chip: anverso, reverso, holograma, selfie, OTP y revisión del agente. */
    add('id', 'chip', 'front', 'back');
    if (idMethod() === 'agent') add('id', 'hologram', 'selfie', 'otp', 'agent');
    add('id', 'idDone');
  }
  if (o.sign) add('sign', 'signature');
  add('lender', 'end');
  return list;
}

/* ---------- Piezas ---------- */
const field = (label, attrs = '', hint = '') => `<label class="field ${hint ? 'is-auto' : ''}"><small>${label}${hint ? `<b>${hint}</b>` : ''}</small><input autocomplete="off" ${attrs}></label>`;
const head = (kicker, title, sub) => `${kicker ? `<p class="screen-kicker">${kicker}</p>` : ''}<h2 class="screen-title">${title}</h2>${sub ? `<p class="screen-sub">${sub}</p>` : ''}`;
const cta = (label, off) => `<button class="phone-primary" type="button" data-next ${off ? 'disabled' : ''}>${label}</button>`;
const isPicked = (group, val) => S.choice[group] === val || (val === 'chip' && S.choice[group] === 'agent');
const choice = (group, val, icon, title, sub, badge) => `<button class="choice ${isPicked(group, val) ? 'is-picked' : ''}" type="button" data-choice="${group}:${val}"><span class="choice-icon">${ICON[icon]}</span><span><strong>${title}</strong><span>${sub}</span>${badge ? `<em>${badge}</em>` : ''}</span></button>`;
const success = (title, sub, label) => `<div class="success"><div class="success-icon" aria-hidden="true">✓</div><h2 class="screen-title">${title}</h2><p class="screen-sub">${sub}</p></div>${cta(label)}`;
const doneList = items => `<ul class="progress-list">${items.map(([a, b], i) => `<li><div>${a}${b ? `<span>${b}</span>` : ''}</div><i class="tick" style="--i:${i}">✓</i></li>`).join('')}</ul>`;
const go = () => t('Continuar', 'Continue');
const shot = k => `<div class="shots"><button class="shot ${S.photos[k] ? 'is-taken' : ''}" type="button" data-shot="${k}">${ART[k]}<span>${k === 'front' ? t('Anverso', 'Front') : t('Reverso', 'Back')}${S.photos[k] ? ' ✓' : ''}</span></button></div>` + cta(go(), !S.photos[k]);
const until = () => { const d = new Date(); d.setFullYear(d.getFullYear() + 5); return d.toLocaleDateString(locale(), { month: 'long', year: 'numeric' }); };

/* ---------- Pantallas: screen = móvil; title, text, list, detail = explicación de la derecha ---------- */
const SCREENS = {
  start: () => ({
    screen: head('', t('Solicita tu préstamo', 'Apply for your loan'), t('Indica tu DNI y el préstamo que necesitas.', 'Enter your ID number and the loan you need.')) +
      `<p class="form-head">${t('Datos identificativos', 'Identification details')}</p>` + field('DNI', 'value="00000000T" maxlength="9"') +
      `<p class="form-head">${t('Préstamo', 'Loan')}</p><div class="boxes"><div class="box"><small>${t('Importe', 'Amount')}</small><strong>${t('10.000 €', '€10,000')}</strong></div><div class="box"><small>${t('Plazo', 'Term')}</small><strong>${t('48 meses', '48 months')}</strong></div></div>` + cta(t('Solicitar préstamo', 'Apply for loan')),
    title: t('El cliente empieza en tu canal', 'The customer starts in your channel'),
    text: t('La solicitud nace en la web o la app del financiador. El dato que requiere el servicio es el DNI. A partir de aquí, el recorrido se adapta a los módulos que has activado.', 'The application starts on the lender’s website or app. The only data the service needs is the ID number. From here, the journey adapts to the modules you have switched on.')
  }),

  /* Identificación */
  idChoose: () => ({
    choose: 'id',
    screen: head('', t('Identifícate', 'Identify yourself'), t('Elige cómo quieres acreditar quién eres.', 'Choose how to prove who you are.')) + '<div class="choices">' + choice('id', 'wallet', 'wallet', 'EUDI Wallet', t('Comparte tu identidad desde tu cartera digital', 'Share your identity from your digital wallet'), t('Recomendado', 'Recommended')) + choice('id', 'chip', 'camera', t('Capturar documento de identidad', 'Capture ID document'), t('Con tu DNI y la cámara del móvil, cuando te concedan el préstamo', 'With your ID card and your phone’s camera, once your loan is approved')) + '</div>',
    title: t('Dos formas de identificarse', 'Two ways to identify'),
    text: t('El cliente elige entre compartir su identidad digital europea o capturar su documento. El orden del recorrido cambia según lo que elija.', 'The customer chooses between sharing their European digital identity or capturing their document. The order of the journey depends on their choice.'),
    list: [t('<strong>EUDI Wallet:</strong> se identifica ahora, en dos pasos.', '<strong>EUDI Wallet:</strong> they identify themselves now, in two steps.'), t('<strong>Documento de identidad:</strong> lo captura al final, con el préstamo ya concedido.', '<strong>ID document:</strong> they capture it at the end, once the loan is approved.')],
    detail: t('Capturar el documento es el paso más incómodo para el cliente y el más caro. Al final, solo lo hacen los clientes con el préstamo concedido.', 'Capturing the document is the most demanding step for the customer and the most expensive one. At the end, only customers with an approved loan do it.')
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
    detail: t('La lectura se hace con un SDK que integras en tu app.', 'The chip is read with an SDK that you integrate into your app.')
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
    screen: head(t('Prueba de vida', 'Liveness check'), t('Ahora, un selfie', 'Now, a selfie'), t('Coloca la cara dentro del óvalo.', 'Place your face inside the oval.')) + `<div class="art art--dark">${ART.selfie}</div><div class="legal"><label><input type="checkbox" data-gate><span>${t('Consiento el tratamiento de mi imagen para verificar mi identidad.', 'I consent to my image being processed to verify my identity.')}</span></label></div>` + cta(t('Hacer selfie', 'Take selfie'), true),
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
  idDone: () => idLate() ? ({
    screen: success(t('Identidad verificada', 'Identity verified'), S.on.sign ? t('Hemos emitido un certificado digital a tu nombre para que firmes el contrato.', 'We have issued a digital certificate in your name so you can sign the contract.') : t('Ya sabemos que eres tú, Lucía.', 'We know it’s you, Lucía.'), S.on.sign ? t('Ver contrato', 'View contract') : go()),
    title: S.on.sign ? t('La identidad abre la puerta al certificado', 'Identity makes the certificate possible') : t('Identidad verificada', 'Identity verified'),
    text: S.on.sign ? t('Con esta verificación se emite el certificado digital a nombre del cliente. Con él firma el contrato.', 'This verification is used to issue the digital certificate in the customer’s name. They use it to sign the contract.') : t('El resultado y sus evidencias quedan listos para entregarse al financiador.', 'The result and its evidence are ready to be delivered to the lender.')
  }) : ({
    screen: success(t('Identidad verificada', 'Identity verified'), needsCertificate() ? t('Con tu autorización, emitiremos un certificado digital a tu nombre.', 'With your authorisation, we will issue a digital certificate in your name.') : t('Ya sabemos que eres tú, Lucía.', 'We know it’s you, Lucía.'), go()),
    title: needsCertificate() ? t('La identidad abre la puerta al certificado', 'Identity makes the certificate possible') : t('Identidad verificada', 'Identity verified'),
    text: needsCertificate() ? t('Con esta verificación se emite el certificado digital a nombre del cliente.', 'This verification is used to issue the digital certificate in the customer’s name.') : t('El resultado y sus evidencias quedan listos para entregarse al financiador.', 'The result and its evidence are ready to be delivered to the lender.')
  }),

  /* Autorizaciones */
  consent: () => {
    const rows = [
      needsPublicData() && t('Autorizo la consulta de mis datos en las Administraciones Públicas.', 'I authorise my data held by public administrations to be consulted.'),
      needsCertificate() && t('Autorizo la emisión de un certificado digital a mi nombre.', 'I authorise a digital certificate to be issued in my name.'),
      S.on.monitor && t('Autorizo a Belender a usar un poder durante 5 años para actualizar mis datos. Confirmaré cada actualización.', 'I authorise Belender to use a power of attorney for 5 years to update my data. I will confirm each update.'),
      t('Autorizo el envío de mis datos al financiador.', 'I authorise my data to be sent to the lender.')
    ].filter(Boolean);
    return {
      screen: head('', t('Revisa tus autorizaciones', 'Review your authorisations'), t('Marca las casillas para continuar.', 'Tick the boxes to continue.')) + `<div class="legal">${rows.map(x => `<label><input type="checkbox" data-gate><span>${x}</span></label>`).join('')}</div>` + cta(t('Autorizar y continuar', 'Authorise and continue'), true),
      title: t('Una sola pantalla de autorizaciones', 'A single authorisation screen'),
      text: t('Solo se piden los permisos que necesitan los módulos activos. Si desactivas un módulo, su autorización desaparece.', 'Only the permissions required by the active modules are requested. If you switch a module off, its authorisation disappears.')
    };
  },

  /* Solo si el documento se captura al final: Cl@ve pide la caducidad del DNI y el SMS de la Seguridad Social, la fecha de nacimiento */
  accessData: () => {
    const sms = accessMethod() === 'sms';
    return {
      screen: head(sms ? 'SMS' : 'Cl@ve', sms ? t('¿Cuándo naciste?', 'When were you born?') : t('¿Cuándo caduca tu DNI?', 'When does your ID card expire?'), t('Necesitamos esta fecha para enviarte el código.', 'We need this date to send you the code.')) +
        (sms ? field(t('Fecha de nacimiento', 'Date of birth'), 'value="14/03/1991" inputmode="numeric" maxlength="10"')
          : field(t('Fecha de caducidad del DNI', 'ID card expiry date'), 'value="20/05/2031" inputmode="numeric" maxlength="10"') + `<div class="art art--low">${ART.expiry}</div><p class="note">${t('Está en el anverso de tu DNI, como «Validez».', 'It is on the front of your ID card, as “Validez”.')}</p>`) +
        cta(t('Enviar código', 'Send code')),
      title: sms ? t('Antes del código, la fecha de nacimiento', 'Before the code, the date of birth') : t('Antes del código, la caducidad del DNI', 'Before the code, the ID card’s expiry date'),
      text: sms ? t('Para enviar el código hacen falta el DNI y la fecha de nacimiento. El DNI ya está en la solicitud. La fecha la escribe el cliente, porque todavía no ha capturado su documento.', 'Sending the code requires the ID number and the date of birth. The ID number is already in the application. The customer types the date, because they have not captured their document yet.')
        : t('Para enviar el código, Cl@ve necesita el DNI y su fecha de caducidad. El DNI ya está en la solicitud. La fecha la escribe el cliente, porque todavía no ha capturado su documento.', 'To send the code, Cl@ve needs the ID number and the card’s expiry date. The ID number is already in the application. The customer types the date, because they have not captured their document yet.'),
      detail: t('Con EUDI Wallet esta pantalla no aparece: la fecha sale del wallet.', 'With the EUDI Wallet this screen does not appear: the date comes from the wallet.')
    };
  },

  /* Login único para el formulario y los documentos: lo elige el sistema (accessMethod) */
  login: () => {
    const sms = accessMethod() === 'sms', late = idLate(), form = formNeedsClave(), docs = docsNeedClave();
    return {
      screen: head(sms ? 'SMS' : 'Cl@ve', t('Introduce el código', 'Enter the code'), t('Te lo acabamos de enviar al móvil.', 'We have just sent it to your phone.')) + field(t('Código de acceso', 'Access code'), 'inputmode="numeric" maxlength="8" placeholder="••••••"') + `<p class="note">${t('En esta demo cualquier código vale y no se envía ningún SMS.', 'In this demo any code works and no SMS is sent.')}</p>` + cta(t('Validar código', 'Validate code')),
      title: sms ? t('Acceso con SMS, elegido por el sistema', 'SMS access, chosen by the system') : t('Acceso con Cl@ve, elegido por el sistema', 'Cl@ve access, chosen by the system'),
      text: form && docs ? t('El acceso es con Cl@ve porque el formulario y los documentos necesitan datos que no están en la Seguridad Social.', 'Access is with Cl@ve because the form and the documents need data that Social Security does not hold.')
        : docs ? t('El acceso es con Cl@ve porque algún documento no está en la Seguridad Social.', 'Access is with Cl@ve because one of the documents is not held by Social Security.')
        : late && sms && S.on.opendata ? t('Todo lo que has pedido está en la Seguridad Social, así que basta con un SMS.', 'Everything you asked for is held by Social Security, so an SMS is enough.')
        : !sms ? t('El acceso es con Cl@ve porque alguna pregunta del formulario necesita datos que no están en la Seguridad Social.', 'Access is with Cl@ve because a question in the form needs data that Social Security does not hold.')
        : S.on.kyc ? t('Las preguntas del formulario solo necesitan datos de la Seguridad Social, así que basta con un SMS.', 'The form questions only need Social Security data, so an SMS is enough.')
        : t('Basta con un SMS.', 'An SMS is enough.'),
      list: late ? [
        S.on.opendata && t('Los documentos se descargan con este mismo acceso.', 'The documents are downloaded with this same access.'),
        t('El cliente no elige el acceso: solo escribe la fecha y el código.', 'The customer does not choose the access: they only type the date and the code.')
      ].filter(Boolean) : [
        S.on.opendata && t('Los documentos se descargan con el certificado emitido a nombre del cliente, sea cual sea la administración.', 'The documents are downloaded with the certificate issued in the customer’s name, whatever the administration.'),
        t('El cliente no elige el acceso ni vuelve a escribir sus datos: va directo al código.', 'The customer does not choose the access or re-enter their details: they go straight to the code.'),
        S.on.id ? t('Los datos de acceso salen de la solicitud y del wallet.', 'The access details come from the application and the wallet.')
          : sms ? t('El DNI sale de la solicitud y la fecha de nacimiento, del wallet.', 'The ID number comes from the application and the date of birth from the wallet.')
          : t('El DNI sale de la solicitud y la fecha de validez del DNI, del wallet.', 'The ID number comes from the application and the ID card’s validity date from the wallet.')
      ].filter(Boolean),
      detail: t('El código autoriza esta consulta concreta. No da acceso a consultas futuras.', 'The code authorises this specific query. It does not allow future ones.')
    };
  },
  kycForm: () => {
    const rows = formRows(), auto = rows.filter(r => r.source), own = rows.filter(r => !r.source);
    const ask = r => r.opts ? `<label class="field"><small>${esc(r.label)}</small><select data-answer="${r.key}">${r.opts.map((o, i) => `<option value="${i}" ${(S.answers[r.key] || 0) === i ? 'selected' : ''}>${o}</option>`).join('')}</select></label>` : field(esc(r.label), `data-answer="${r.key}" value="${esc(S.answers[r.key] || '')}"`);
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
    text: idLate() ? t('Belender descarga los documentos originales de cada administración con el acceso que el cliente ya ha autorizado y extrae sus datos. El cliente no introduce más códigos.', 'Belender downloads the original documents from each administration with the access the customer has already authorised and extracts their data. The customer does not enter any more codes.')
      : t('Belender descarga los documentos originales de cada administración con el certificado emitido a nombre del cliente y extrae sus datos. El cliente no introduce más códigos.', 'Belender downloads the original documents from each administration with the certificate issued in the customer’s name and extracts their data. The customer does not enter any more codes.'),
    detail: t('El acceso puede ser con Cl@ve, con el certificado del cliente o con el poder.', 'Access can be with Cl@ve, the customer’s certificate or the power of attorney.')
  }),

  /* Decisión del financiador; después, la captura del documento (si no hubo wallet) y la firma */
  approved: () => ({
    screen: idLate() ? success(t('¡Préstamo concedido!', 'Loan approved!'), S.on.sign ? t('Solo falta verificar tu identidad y firmar el contrato. Ten tu DNI a mano.', 'All that’s left is verifying your identity and signing the contract. Have your ID card to hand.') : t('Solo falta verificar tu identidad. Ten tu DNI a mano.', 'All that’s left is verifying your identity. Have your ID card to hand.'), t('Verificar mi identidad', 'Verify my identity'))
      : success(t('¡Préstamo concedido!', 'Loan approved!'), t('Solo falta firmar el contrato.', 'All that’s left is signing the contract.'), t('Ver contrato', 'View contract')),
    title: t('Tu decisión de riesgo', 'Your credit decision'),
    detail: idLate() ? t('Ahora el cliente captura su documento. Es el paso más incómodo y más caro, así que solo llegan a él los clientes con el préstamo concedido.', 'Now the customer captures their document. It is the most demanding and most expensive step, so only customers with an approved loan reach it.') : '',
    text: idLate() && !['kyc', 'opendata', 'fraud', 'defaults'].some(m => S.on[m]) ? t('El financiador decide si concede el préstamo. Belender no interviene en esta decisión.', 'The lender decides whether to approve the loan. Belender plays no part in this decision.') : t('Con la información ya entregada, el financiador decide. Belender no interviene en esta decisión.', 'With the information already delivered, the lender decides. Belender plays no part in this decision.')
  }),
  signature: () => ({
    screen: head(t('Formalización', 'Formalisation'), t('Firma el contrato', 'Sign the contract'), t('Léelo antes de firmar.', 'Read it before signing.')) + `<div class="art">${ART.contract}</div>` + field(t('Código de firma', 'Signing code'), 'inputmode="numeric" maxlength="8" placeholder="••••••"') + cta(t('Firmar contrato', 'Sign contract')),
    title: t('Firma con el certificado del cliente', 'Signing with the customer’s certificate'),
    text: t('El cliente revisa el contrato y lo firma con el certificado emitido a su nombre. Un código confirma que es él quien firma.', 'The customer reviews the contract and signs it with the certificate issued in their name. A code confirms that they are the one signing.')
  }),

  /* Cierre */
  end: () => ({
    screen: idLate() && !S.on.sign ? success(t('Todo listo', 'All done'), t('Tu préstamo está concedido y tu identidad, verificada.', 'Your loan is approved and your identity is verified.'), t('Terminar', 'Finish'))
      : success(S.on.sign ? t('Préstamo formalizado', 'Loan formalised') : t('Solicitud enviada', 'Application sent'), S.on.sign ? t('Recibirás una copia del contrato firmado.', 'You will receive a copy of the signed contract.') : t('Te daremos una respuesta pronto.', 'We will give you an answer soon.'), t('Terminar', 'Finish')),
    title: t('Fin del recorrido', 'End of the journey'),
    text: t('El cliente ha terminado. Veamos qué recibe el financiador.', 'The customer has finished. Let’s see what the lender receives.')
  })
  /* Seguimiento no tiene pantallas: solo aparece en el outcome. */
};
