/* Outcome: qué recibe el financiador de cada módulo, según el recorrido elegido. */
const JSON_KEY = { id: 'identification', kyc: 'personal_data_form', fraud: 'fraud', defaults: 'defaults_register', opendata: 'opendata', sign: 'signature', monitor: 'monitoring' };

const table = (heads, rows, cls = '') => `<div class="scroll"><table class="${cls}">${heads ? `<thead><tr>${heads.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const ticks = list => `<ul class="ticks">${list.map(x => `<li>${x}</li>`).join('')}</ul>`;
const tag = (text, kind = '') => `<span class="tagx ${kind ? 'tagx--' + kind : ''}">${text}</span>`;
const isoDate = (years = 0) => { const d = new Date(); d.setFullYear(d.getFullYear() + years); return d.toISOString().slice(0, 10); };
const today = () => new Date().toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' });

const RESULTS = {
  id: () => {
    const m = idMethod(), captured = m !== 'wallet';
    const checks = {
      wallet: [t('Firma del PID válida', 'PID signature valid'), t('Emisor del PID en la lista de confianza', 'PID issuer on the trusted list'), t('Autorización del cliente registrada', 'Customer authorisation recorded')],
      chip: [t('Datos del chip firmados por el emisor', 'Chip data signed by the issuer'), t('Los datos impresos coinciden con los del chip', 'Printed data matches chip data')],
      agent: [t('Documento auténtico', 'Document is authentic'), t('Holograma verificado', 'Hologram verified'), t('El selfie coincide con la foto impresa', 'Selfie matches the printed photo'), t('Prueba de vida superada', 'Liveness check passed'), t('Código de un solo uso verificado', 'One-time code verified'), t('Identificación validada por un agente', 'Identification validated by an agent')]
    }[m];
    const files = [captured ? t('Imagen del anverso y del reverso', 'Front and back images') : t('PID extraído del wallet', 'PID extracted from the wallet'),
      t('Documento firmado que acredita el cumplimiento de la identificación según el Reglamento (UE) 2024/1624, de prevención del blanqueo de capitales', 'Signed document certifying that the identification complies with Regulation (EU) 2024/1624 on the prevention of money laundering')];
    const person = [[t('Nombre', 'Name'), 'Lucía Martín Soler'], ['DNI', '00000000T'], [t('Nacimiento', 'Date of birth'), '14/03/1991'], [t('Nacionalidad', 'Nationality'), t('Española', 'Spanish')]];
    if (captured) person.push([t('Caducidad del DNI', 'ID card expiry'), '20/05/2031']);
    return {
      summary: t('Verificada con ', 'Verified with ') + ID_NAME()[m], title: t('Identidad verificada', 'Identity verified'),
      text: {
        wallet: t('Recibes los datos del PID ya validados. No hay imágenes porque el cliente no captura nada.', 'You receive the validated PID data. There are no images because the customer captures nothing.'),
        chip: t('Recibes los datos firmados del chip, las imágenes y el resultado de cada comprobación. Llega después de conceder el préstamo.', 'You receive the signed chip data, the images and the result of each check. It arrives after the loan is approved.'),
        agent: t('Recibes los datos del documento, las imágenes y el resultado de cada comprobación, incluida la revisión del agente. Llega después de conceder el préstamo.', 'You receive the document data, the images and the result of each check, including the agent’s review. It arrives after the loan is approved.')
      }[m],
      html: `<div class="split"><div><h3>${t('Datos', 'Data')}</h3>${table(null, person, 'kv')}</div><div><h3>${t('Comprobaciones', 'Checks')}</h3>${ticks(checks)}</div></div>` +
        `<div class="callout"><strong>${t('Archivos incluidos', 'Files included')}</strong><ul>${files.map(f => `<li>${f}</li>`).join('')}</ul></div>`,
      json: {
        status: 'verified', method: { wallet: 'eudi_wallet', chip: 'id_document_chip', agent: 'id_document_agent' }[m],
        person: { first_name: 'Lucía', last_name: 'Martín Soler', document_number: '00000000T', birth_date: '1991-03-14', nationality: 'ES', ...(captured ? { document_expiry_date: '2031-05-20' } : {}) },
        checks: { wallet: { pid_signature: 'valid', issuer_trusted: true }, chip: { chip_signature: 'valid', data_match: true }, agent: { document_authentic: true, hologram: true, face_match: true, liveness: true, otp_verified: true, agent_review: 'approved' } }[m],
        files: [...(captured ? ['front.jpg', 'back.jpg'] : ['pid.json']), 'identification_evidence_signed.pdf']
      }
    };
  },

  kyc: () => {
    const rows = formRows(), auto = rows.filter(r => r.source).length;
    return {
      summary: rows.length ? t(`Validado por el cliente, ${auto} de ${rows.length} datos oficiales`, `Validated by the customer, ${auto} of ${rows.length} official answers`) : t('Sin preguntas', 'No questions'),
      title: t('Formulario validado por el cliente', 'Form validated by the customer'),
      text: accessMethod() === 'sms' ? t('El sistema usó SMS porque tus preguntas solo necesitan datos de la Seguridad Social. El resto lo declara el cliente.', 'The system used SMS because your questions only need Social Security data. The customer declares the rest.')
        : !formNeedsClave() ? t('El sistema usó Cl@ve porque alguno de tus documentos no está en la Seguridad Social. El cliente declara solo lo que no consta en las administraciones.', 'The system used Cl@ve because one of your documents is not held by Social Security. The customer only declares what the administrations do not hold.')
        : t('El sistema usó Cl@ve porque alguna pregunta necesita datos de Hacienda. Los datos oficiales salen de Hacienda y de la Seguridad Social; el cliente declara solo lo que no consta en ellas.', 'The system used Cl@ve because a question needs tax agency data. The official data comes from the tax agency and Social Security; the customer only declares what they do not hold.'),
      html: rows.length ? `<p class="form-meta">${tag(FORMS[S.form]().name)} <span>${t('Validado el', 'Validated on')} ${today()}</span></p>` + table([t('Pregunta', 'Question'), t('Respuesta', 'Answer'), t('Origen', 'Source')], rows.map(r => [esc(r.label), `<strong>${esc(r.value)}</strong>`, r.source ? tag(r.source) : tag(t('Declarado', 'Declared'), 'own')]))
        : `<p class="callout">${t('El formulario no tiene preguntas. Añádelas en la configuración.', 'The form has no questions. Add some in the configuration.')}</p>`,
      json: { form: S.form === 'kyc' ? 'kyc' : 'financial_employment_family', access: accessMethod(), validated_by_customer: true, validated_at: isoDate(), answers: rows.map(r => ({ field: r.key, value: r.value, source: r.source || 'declared' })) }
    };
  },

  /* Validaciones y formato de entrega pendientes de definir. */
  fraud: () => ({
    summary: t('Entrega en definición', 'Deliverable being defined'), title: t('Alertas de fraude del dispositivo', 'Device fraud alerts'),
    text: t('El dispositivo se analiza en segundo plano durante el recorrido. El resultado llega solo aquí, junto con el resto de la entrega.', 'The device is analysed in the background during the journey. The result appears only here, with the rest of the deliverables.'),
    html: ticks([t('No añade pantallas al recorrido del cliente', 'Adds no screens to the customer journey'), t('No detiene la solicitud', 'Does not stop the application'), t('Tú decides qué hacer con cada alerta', 'You decide what to do with each alert')]) + `<p class="callout"><strong>${t('En definición.', 'Being defined.')}</strong> ${t('Estamos concretando qué validaciones incluye y en qué formato se entregan.', 'We are working out which checks it includes and the format in which they are delivered.')}</p>`,
    json: null
  }),

  /* Consulta con el DNI de la primera pantalla. El cliente de la demo no figura; el formato es ilustrativo. */
  defaults: () => ({
    summary: t('No figura con impagos', 'No recorded defaults'), title: t('Fichero de impagos', 'Defaults register'),
    text: t('Se consulta con el DNI que el cliente da al pedir el préstamo, sin ningún paso más por su parte.', 'The check uses the ID number the customer gives when applying for the loan, with no further steps on their side.'),
    html: table(null, [['DNI', '00000000T'], [t('Fecha de la consulta', 'Check date'), today()], [t('Resultado', 'Result'), t('No figura con impagos', 'No recorded defaults')]], 'kv') +
      `<p class="callout">${t('Si el cliente figura, recibes cada impago registrado: acreedor, importe y fecha.', 'If the customer is listed, you receive each recorded default: creditor, amount and date.')}</p>`,
    json: { status: 'not_found', document_number: '00000000T', checked_at: isoDate(), defaults: [] }
  }),

  opendata: () => ({
    summary: t(`${DOCS().length} documentos en PDF y JSON`, `${DOCS().length} documents as PDF and JSON`), title: t('Documentos oficiales', 'Official documents'),
    text: t(`Cada documento llega en dos formatos: el PDF original de la administración y sus datos estructurados, listos para tu motor de decisión. `, `Each document comes in two formats: the original PDF from the administration and its structured data, ready for your decision engine. `) + (idLate() ? t('Descargados con el acceso del cliente por ', 'Downloaded with the customer’s access via ') + KYC_NAME()[accessMethod()] + '.' : t('Descargados con el certificado emitido a nombre del cliente.', 'Downloaded with the certificate issued in the customer’s name.')),
    html: table([t('Documento', 'Document'), t('Administración', 'Administration'), t('Formato', 'Format')], DOCS().map(([, n, s]) => [`<strong>${n}</strong>`, s, `${tag('PDF')} ${tag('JSON')}`])),
    json: { status: 'all_documents_downloaded', access: idLate() ? accessMethod() : 'customer_certificate', documents: DOCS().map(([k]) => ({ type: k, pdf: k + '.pdf', json: k + '.json' })) }
  }),

  sign: () => ({
    summary: t('Contrato firmado con certificado', 'Contract signed with certificate'), title: t('Contrato firmado', 'Signed contract'),
    text: t('Recibes el contrato con la firma del cliente incrustada en el PDF y un informe con las evidencias.', 'You receive the contract with the customer’s signature embedded in the PDF and a report with the evidence.'),
    html: `<div class="split"><div><h3>${t('Firma', 'Signature')}</h3>${table(null, [[t('Firmante', 'Signatory'), 'Lucía Martín Soler'], [t('Método', 'Method'), t('Certificado digital y código', 'Digital certificate and code')], [t('Fecha', 'Date'), today()]], 'kv')}</div><div><h3>${t('Archivos', 'Files')}</h3>${ticks([t('Contrato firmado (PDF)', 'Signed contract (PDF)'), t('Informe de evidencias (PDF)', 'Evidence report (PDF)')])}</div></div>`,
    json: { status: 'signed', signed_at: isoDate(), method: 'digital_certificate', files: ['contract_signed.pdf', 'evidence_report.pdf'] }
  }),

  monitor: () => {
    const y = new Date().getFullYear(), form = S.on.kyc, docs = S.on.opendata, A = ALERTS(), keys = [...S.alerts], n = keys.length, every = PERIOD_EVERY()[S.period];
    const type = { work: 'employment_status', income: 'income', property: 'properties', aapp: 'public_administration_incidents' };
    return {
      summary: (n ? t(`${n} ${n > 1 ? 'alertas' : 'alerta'} ${every} y a demanda hasta `, `${n} ${n > 1 ? 'alerts' : 'alert'} ${every} and on demand until `) : t('A demanda hasta ', 'On demand until ')) + until(),
      title: n ? t('Alertas y actualizaciones durante 5 años', 'Alerts and updates for 5 years') : t('Actualizaciones a demanda durante 5 años', 'Updates on demand for 5 years'),
      text: (n ? t(`Revisamos ${every} los cambios que has elegido y te avisamos si hay alguno. `, `We check the changes you chose ${every} and let you know if there are any. `) : '') + t('Pides la actualización cuando la necesitas y el cliente la confirma con un check. No tiene que identificarse otra vez.', 'You request the update when you need it and the customer confirms it with a tick. They do not have to identify themselves again.'),
      html: `<ol class="years">${[0, 1, 2, 3, 4, 5].map(i => `<li>${y + i}</li>`).join('')}</ol>` +
        (n ? `<h3>${t('Alertas', 'Alerts')} · ${PERIODS()[S.period]}</h3>${table([t('Alerta', 'Alert'), t('Última revisión', 'Last check'), t('Resultado', 'Result')], keys.map(k => [`<strong>${A[k]}</strong>`, today(), t('Sin cambios', 'No changes')]))}<div class="gap"></div>` : '') +
        `<div class="split"><div><h3>${t('Actualización a demanda', 'Update on demand')}</h3>${table(null, [['1', t('Solicitas la actualización', 'You request the update')], ['2', t('El cliente la confirma con un check', 'The customer confirms it with a tick')], ['3', t('Recibes la información renovada', 'You receive the renewed information')]], 'kv')}</div><div><h3>${t('Qué recibes cada vez', 'What you receive each time')}</h3>${ticks([form && t('Datos del formulario actualizados', 'Updated form data'), docs && t('Documentos oficiales renovados, en PDF y JSON', 'Renewed official documents, as PDF and JSON')].filter(Boolean))}</div></div><p class="callout">${t('El servicio termina antes si el cliente retira su autorización.', 'The service ends earlier if the customer withdraws their authorisation.')}</p>`,
      json: {
        status: 'active', mode: n ? 'alerts_and_on_demand' : 'on_demand', valid_until: isoDate(5),
        ...(n ? { alerts: { frequency: S.period, items: keys.map(k => ({ type: type[k], last_check: isoDate(), changed: false })) } } : {}),
        update_example: { confirmed_by_customer: true, delivered: [form && 'personal_data_form', docs && 'documents'].filter(Boolean) }
      }
    };
  }
};
