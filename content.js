/* Estado, módulos y formulario. Para añadir un módulo: MODULES + MOD (aquí), sus pantallas en screens.js
   (SCREENS y journeySteps) y su entrega en results.js (RESULTS y JSON_KEY). Todos los datos son ficticios. */
let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'es';
const t = (es, en) => (lang === 'en' ? en : es);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const locale = () => (lang === 'en' ? 'en-GB' : 'es-ES');

/* ---------- Estado ---------- */
const S = {
  phase: 'config',
  on: { id: true, kyc: true, fraud: true, opendata: true, sign: true, monitor: true },
  choice: { process: null, id: null },      // los elige el cliente · process: auto | manual · id: wallet | chip | agent
  uploads: new Set(),                       // proceso manual: documentos ya subidos
  form: 'kyc', fields: new Set(), custom: [], answers: {},
  docs: new Set(['employment_history', 'contributions', 'income_tax_return', 'aeat_debts', 'cirbe']),   // Opendata: qué se descarga
  checks: new Set(['second_chance', 'subscriber_match', 'sanctions_pep', 'sim_swapping']),                 // Fraude
  alerts: new Set(['work', 'income', 'property', 'aapp']), period: 'monthly',                            // Seguimiento
  step: 'start', photos: { front: false, back: false },
  result: null, json: false, notice: ''
};
const idMethod = () => S.choice.id || 'wallet';
/* Proceso automático: 1 código si todo está en la Seguridad Social (SMS: DNI, fecha de nacimiento y teléfono) y 2 si hace falta
   algo más (Cl@ve: DNI y su caducidad; Seguridad Social y Agencia Tributaria). Cuentan las preguntas del formulario y los documentos. */
const autoFields = () => S.on.kyc ? [...S.fields].map(k => FIELDS[k]()).filter(f => !f.opts) : [];
const docAdmins = () => S.on.opendata ? DOCS().map(d => d[2]) : [];
const accessMethod = () => autoFields().some(f => !f.sms) || docAdmins().some(a => a !== SS()) ? 'clave' : 'sms';
const accesses = () => [[...autoFields().map(f => f[accessMethod()]), ...docAdmins()].includes(SS()) && 'ss', accessMethod() === 'clave' && 'aeat'].filter(Boolean);
const ACCESS = () => ({ ss: t('Seguridad Social', 'Social Security'), aeat: t('Agencia Tributaria', 'Tax Agency') });
const needsPublicData = () => accesses().length > 0;          // si no, no hay nada que automatizar y no se pregunta
const isManual = () => needsPublicData() && S.choice.process === 'manual';
const PROCESS_NAME = () => ({ auto: t('Proceso automático', 'Automatic process'), manual: t('Proceso manual', 'Manual process') });
const ID_NAME = () => ({ wallet: 'EUDI Wallet', chip: t('DNI con chip', 'ID card with chip'), agent: t('DNI con agente', 'ID card with agent') });

/* ---------- Iconos ---------- */
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  process: svg('<path d="M4 7h11M12 4l3 3-3 3M20 17H9M12 14l-3 3 3 3"/>'),
  auto: svg('<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>'),
  manual: svg('<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>'),
  id: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16a3 3 0 0 1 6 0M14 10h4M14 14h3"/>'),
  kyc: svg('<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5"/>'),
  fraud: svg('<path d="M12 3l8 3v6c0 4.5-3.2 7.7-8 9-4.8-1.3-8-4.5-8-9V6zM12 8v5M12 16.2v.1"/>'),
  opendata: svg('<path d="M3 10 12 4l9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>'),
  sign: svg('<path d="M4 20c3-6 5-6 6-3s3 2 4-1 3-1 6 0M14 4l5 5-7 7H8v-4z"/>'),
  monitor: svg('<path d="M20 11a8 8 0 0 0-14.5-3.5L3 10M4 13a8 8 0 0 0 14.5 3.5L21 14M3 5v5h5M21 19v-5h-5"/>'),
  consent: svg('<path d="M9 12l2 2 4-4"/><rect x="4" y="4" width="16" height="16" rx="4"/>'),
  lender: svg('<path d="M4 20V6l8-3 8 3v14M2 20h20M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 20v-3h4v3"/>'),
  wallet: svg('<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18M16 14h.01M6 5V3h12v2"/>'),
  camera: svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  key: svg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 20 3M17 6l3 3M14.5 8.5l2 2"/>'),
  access: svg('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 20 3M17 6l3 3M14.5 8.5l2 2"/>'),
  sms: svg('<path d="M4 5h16v11H10l-5 4v-4H4zM8 10.500h.01M12 10.500h.01M16 10.500h.01"/>')
};

/* ---------- Módulos ---------- */
const MODULES = ['id', 'kyc', 'fraud', 'opendata', 'sign', 'monitor'];
const FORMS = {
  kyc: () => ({ name: 'KYC', text: t('Conocer al cliente: quién es, a qué se dedica y de dónde sale su dinero.', 'Know your customer: who they are, what they do and where their money comes from.') }),
  situation: () => ({ name: t('Situación económica, laboral y familiar', 'Financial, employment and family situation'), text: t('Estudiar la operación: ingresos, empleo, vivienda y personas a cargo.', 'Assess the transaction: income, employment, housing and dependants.') })
};
const MOD = {
  id: () => ({ name: t('Identificación', 'Identification'), text: t('El cliente acredita quién es con su EUDI Wallet o capturando su documento de identidad.<br>Cumple la nueva normativa europea de identificación (julio de 2027) y de EUDI Wallet (diciembre de 2027).', 'The customer proves who they are with their EUDI Wallet or by capturing their ID document.<br>Complies with the new EU rules on identification (July 2027) and on the EUDI Wallet (December 2027).') }),
  kyc: () => ({ name: t('KYC / Formulario de datos personales', 'KYC / Personal data form'), short: S.form === 'kyc' ? 'KYC' : t('Formulario', 'Form'), text: t('Tu formulario, autorrellenado con los datos que el cliente tiene en las AAPP y validado por él.', 'Your form, filled in with the data public administrations hold about the customer and validated by them.') }),
  fraud: () => ({ name: t('Fraude', 'Fraud'), text: t('Comprobaciones en segundo plano que te avisan de las señales de riesgo. Tú eliges cuáles activar.', 'Background checks that flag risk signals to you. You choose which ones to switch on.') }),
  opendata: () => ({ name: 'Opendata', text: t('Extracción de documentos y datos de las AAPP: el PDF original y sus datos estructurados.', 'Retrieval of documents and data from public administrations: the original PDF and its structured data.') }),
  sign: () => ({ name: t('Firma', 'Signature'), text: t('El cliente firma el contrato con su certificado digital.', 'The customer signs the contract with their digital certificate.') }),
  monitor: () => ({ name: t('Seguimiento y/o alertas', 'Monitoring and/or alerts'), text: t('Durante 5 años puedes actualizar la información a demanda o configurar alertas automáticas.', 'For 5 years you can update the information on demand or set up automatic alerts.') })
};
const shortName = m => MOD[m]().short || MOD[m]().name;
const listNames = keys => new Intl.ListFormat(lang, { type: 'conjunction' }).format(keys.map(shortName));
const modName = m => m === 'lender' ? t('Financiador', 'Lender') : m === 'process' ? t('Proceso', 'Process') : m === 'consent' ? t('Autorización', 'Authorisation') : m === 'access' ? t('Acceso', 'Access') : shortName(m);

/* ---------- Preguntas del formulario ----------
   clave / sms = administración de la que sale el dato con cada acceso (null = ese acceso no lo trae).
   SMS solo llega a la Seguridad Social; Cl@ve llega también a la AEAT. Con opts, la respuesta la da siempre el cliente. */
const SS = () => t('Seguridad Social', 'Social Security'), AEAT = () => 'AEAT';
const FIELDS = {
  full_name: () => ({ l: t('Nombre y apellidos', 'Full name'), v: 'Lucía Martín Soler', clave: SS(), sms: SS() }),
  birth_date: () => ({ l: t('Fecha de nacimiento', 'Date of birth'), v: '14/03/1991', clave: SS(), sms: SS() }),
  nationality: () => ({ l: t('Nacionalidad', 'Nationality'), v: t('Española', 'Spanish'), clave: AEAT(), sms: null }),
  address: () => ({ l: t('Domicilio', 'Address'), v: t('Calle Ejemplo 12, Madrid', '12 Example Street, Madrid'), clave: AEAT(), sms: SS() }),
  phone: () => ({ l: t('Teléfono', 'Phone'), v: '600 000 000', clave: SS(), sms: SS() }),
  marital_status: () => ({ l: t('Estado civil', 'Marital status'), v: t('Soltera', 'Single'), clave: AEAT(), sms: null }),
  children: () => ({ l: t('Hijos a cargo', 'Dependent children'), v: '0', clave: AEAT(), sms: null }),
  work_status: () => ({ l: t('Situación laboral', 'Employment status'), v: t('Por cuenta ajena', 'Employed'), clave: SS(), sms: SS() }),
  employer: () => ({ l: t('Empresa', 'Employer'), v: t('Empresa Demo, S. L.', 'Demo Company Ltd'), clave: SS(), sms: SS() }),
  contract: () => ({ l: t('Tipo de contrato', 'Contract type'), v: t('Indefinido', 'Permanent'), clave: SS(), sms: SS() }),
  seniority: () => ({ l: t('Antigüedad en la empresa', 'Time with employer'), v: t('6 años', '6 years'), clave: SS(), sms: SS() }),
  income: () => ({ l: t('Ingresos', 'Income'), v: t('34.800 € al año', '€34,800 a year'), vSms: t('2.900 € al mes', '€2,900 a month'), clave: AEAT(), sms: SS() }),
  pep: () => ({ l: t('¿Tienes un cargo de responsabilidad pública?', 'Do you hold a prominent public position?'), opts: [t('No', 'No'), t('Sí', 'Yes')] }),
  purpose: () => ({ l: t('Finalidad del préstamo', 'Purpose of the loan'), opts: [t('Reforma de vivienda', 'Home improvement'), t('Vehículo', 'Vehicle'), t('Estudios', 'Education')] }),
  funds: () => ({ l: t('Origen de los fondos', 'Source of funds'), opts: [t('Nómina', 'Salary'), t('Actividad profesional', 'Self-employment'), t('Ahorros', 'Savings')] }),
  tax_abroad: () => ({ l: t('¿Tributas fuera de España?', 'Are you a tax resident outside Spain?'), opts: [t('No', 'No'), t('Sí', 'Yes')] }),
  housing: () => ({ l: t('Tipo de vivienda', 'Type of housing'), opts: [t('Alquiler', 'Rented'), t('En propiedad', 'Owned'), t('Familiar', 'Family home')] }),
  housing_cost: () => ({ l: t('Gasto mensual en vivienda', 'Monthly housing cost'), opts: [t('De 500 a 1.000 €', '€500 to €1,000'), t('Menos de 500 €', 'Under €500'), t('Más de 1.000 €', 'Over €1,000')] })
};
const FORM_FIELDS = {
  kyc: ['full_name', 'birth_date', 'nationality', 'address', 'work_status', 'employer', 'income', 'pep', 'purpose', 'funds', 'tax_abroad'],
  situation: ['full_name', 'birth_date', 'address', 'marital_status', 'children', 'work_status', 'employer', 'contract', 'seniority', 'income', 'housing', 'housing_cost']
};
function setForm(f) { S.form = FORM_FIELDS[f] ? f : 'kyc'; S.fields = new Set(FORM_FIELDS[S.form]); S.answers = {}; }
setForm(new URLSearchParams(location.search).get('f') || 'kyc');

/* Cada pregunta activa, con su respuesta y su origen (source null = la declara el cliente). En el proceso manual las declara todas. */
function formRows() {
  const manual = isManual(), rows = Object.keys(FIELDS).filter(k => S.fields.has(k)).map(k => {
    const f = FIELDS[k](), source = f.opts || manual ? null : f[accessMethod()];
    const v = !manual && accessMethod() === 'sms' && f.vSms || f.v;
    return { key: k, label: f.l, opts: f.opts, source, value: source ? v : f.opts ? f.opts[S.answers[k] || 0] : S.answers[k] || v };
  });
  if (manual) rows.unshift({ key: 'document_number', label: 'DNI', source: null, value: S.answers.document_number || '00000000T' });   // en el automático se pide para el acceso
  return rows.concat(S.custom.map((q, i) => ({ key: 'custom_' + (i + 1), label: q, source: null, value: S.answers['custom_' + (i + 1)] || t('Respuesta del cliente', 'Customer’s answer') })));
}

/* ---------- Documentos Opendata ---------- */
/* Catálogo por administración. Cada documento: [clave, nombre]. */
const DOC_GROUPS = () => [
  [SS(), [['employment_history', t('Vida laboral', 'Employment history')], ['contributions', t('Cotizaciones', 'Contributions')], ['ss_debts', t('Deudas SS', 'Social Security debts')], ['pensions', t('Pensiones', 'Pensions')], ['self_employed', t('Autónomo', 'Self-employed')]]],
  ['AEAT', [['withholding_certificate', t('Certificado de retenciones', 'Withholding certificate')], ['income_tax_return', t('Renta', 'Income tax return')], ['tax_forms', t('Modelos fiscales', 'Tax forms')], ['aeat_debts', t('Deudas AEAT', 'Tax debts')], ['tax_census', t('Censo', 'Tax census')]]],
  [t('Banco de España', 'Bank of Spain'), [['cirbe', 'CIRBE']]],
  ['Catastro', [['properties', t('Inmuebles', 'Properties')]]]
];
/* Documentos marcados: [clave, nombre, administración] */
const DOCS = () => DOC_GROUPS().flatMap(([admin, docs]) => docs.filter(([k]) => S.docs.has(k)).map(([k, n]) => [k, n, admin]));

/* ---------- Comprobaciones de Fraude ---------- */
/* Cada una se activa por separado: [nombre, qué valida]. Sin Firma no hay teléfono de firma y se comprueba el del cliente. */
const CHECKS = () => ({
  second_chance: [t('Segunda oportunidad', 'Second Chance Law'), t('Valida que el cliente no está inmerso en un proceso de condonación de deudas.', 'Checks that the customer is not going through a debt relief process.')],
  subscriber_match: ['Subscriber match', S.on.sign ? t('Valida que el documento de identidad es del titular del teléfono con el que firma el contrato.', 'Checks that the ID document belongs to the owner of the phone number used to sign the contract.') : t('Valida que el documento de identidad es del titular del teléfono del cliente.', 'Checks that the ID document belongs to the owner of the customer’s phone number.')],
  sanctions_pep: [t('Listas de sanciones / PEP', 'Sanctions / PEP lists'), t('Valida si el cliente consta en listas de sanciones nacionales o internacionales, o en listas de personas con responsabilidad pública (PEP).', 'Checks whether the customer appears on national or international sanctions lists, or on lists of politically exposed persons (PEP).')],
  sim_swapping: ['SIM swapping', t('Valida la fecha de activación de la tarjeta SIM.', 'Checks the activation date of the SIM card.')]
});
const activeChecks = () => Object.keys(CHECKS()).filter(k => S.checks.has(k));

/* ---------- Alertas de Seguimiento ---------- */
/* «Cambio en inmuebles»: cambios en las propiedades del cliente que vemos en el Catastro. */
const ALERTS = () => ({ work: t('Cambio de situación laboral', 'Change in employment status'), income: t('Cambio de ingresos', 'Change in income'), property: t('Cambio en inmuebles', 'Change in properties'), aapp: t('Cambio de incidencias en las AAPP', 'Change in public administration incidents') });
const PERIOD_EVERY = () => ({ monthly: t('cada mes', 'every month'), quarterly: t('cada trimestre', 'every quarter'), yearly: t('cada año', 'every year') });
const PERIODS = () => ({ monthly: t('Mensual', 'Monthly'), quarterly: t('Trimestral', 'Quarterly'), yearly: t('Anual', 'Yearly') });
