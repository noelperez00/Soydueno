// Guías para el comprador. Cada dato lleva su fuente al final de la guía. Revisar las cifras cada enero (la DGII las ajusta por inflación).
export const REVISADO = '2026-12-20';
export const GUIAS = [
  {
    slug: 'impuestos-al-comprar',
    titulo: 'Impuestos y gastos al comprar una propiedad en República Dominicana (2026)',
    corto: 'Impuestos y gastos al comprar',
    desc: 'Cuánto se paga de transferencia, de hipoteca y de IPI al comprar una vivienda en República Dominicana en 2026, con un ejemplo calculado.',
    claves: [
      'El comprador paga el 3 % de transferencia sobre el mayor valor entre el precio del contrato y la tasación de la DGII.',
      'Si compra con préstamo, la inscripción de la hipoteca paga 2 % en 2026, 1 % en 2027 y nada desde 2028.',
      'El IPI es anual: 1 % solo sobre lo que pase de RD$10,695,494 en el total de sus inmuebles.',
    ],
    secciones: [
      { h: 'Impuesto de transferencia: 3 %', p: [
        'Para inscribir la propiedad a su nombre, el comprador paga a la Dirección General de Impuestos Internos (DGII) un impuesto del 3 %. Se calcula sobre el valor mayor entre el precio que dice el contrato y la tasación que hace la DGII. Sin ese pago, el Registro de Títulos no inscribe la compra.',
        'La reforma fiscal de junio de 2026 (Ley 30-26) no eliminó este impuesto: sigue en 3 %.',
      ] },
      { h: 'Impuesto por inscribir la hipoteca', p: [
        'Si compra con un préstamo, al inscribir la hipoteca se paga un impuesto sobre el monto garantizado. La Ley 30-26 lo reduce por etapas: 2 % en 2026, 1 % en 2027 y se elimina a partir de 2028.',
      ] },
      { h: 'Impuesto al Patrimonio Inmobiliario (IPI)', p: [
        'Es un impuesto anual del 1 % para personas físicas y fideicomisos. En 2026 solo se paga sobre la parte del total de sus inmuebles que pase de RD$10,695,494, según la valoración de la DGII.',
        'Queda exenta la vivienda de una persona de 65 años o más, siempre que sea su único inmueble.',
      ] },
      { h: 'Ejemplo calculado', tabla: {
        cab: ['Concepto', 'Cálculo', 'Monto'],
        filas: [
          ['Transferencia', '3 % × RD$6,000,000 (precio mayor que la tasación de RD$5,500,000)', 'RD$180,000'],
          ['Hipoteca en 2026', '2 % × RD$4,800,000 de préstamo (80 %)', 'RD$96,000'],
          ['Hipoteca en 2027', '1 % × RD$4,800,000', 'RD$48,000'],
          ['IPI anual', '1 % × (RD$12,000,000 − RD$10,695,494) de patrimonio total', 'RD$13,045.06'],
        ],
      }, p: ['Además se pagan los honorarios del abogado y pequeñas tasas del Registro de Títulos. Pida al abogado su tarifa por escrito antes de empezar.'] },
      { h: 'Exenciones que pueden aplicarle', l: [
        'Primera vivienda de bajo costo comprada en un fideicomiso: exenta del impuesto de transferencia si el precio no pasa de RD$5,450,851.12 en 2026.',
        'Proyectos turísticos con régimen CONFOTUR: el primer comprador puede estar exento del 3 % de transferencia. Confirme que el proyecto tenga la aprobación vigente.',
      ] },
    ],
    fuentes: [
      ['DGII · Impuesto al Patrimonio Inmobiliario (IPI)', 'https://dgii.gov.do/cicloContribuyente/obligacionesTributarias/principalesImpuestos/Paginas/impuestoPatrimonioInmobiliario.aspx'],
      ['DGII · Ley 18-88 sobre el IPI', 'https://www.dgii.gov.do/legislacion/leyesTributarias/Documents/Leyes%20sobre%20Tenencia,%20Transferencia%20y%20Organizaci%C3%B3n%20de%20Patrimonio/18-88.pdf'],
      ['DGII · Bono Vivienda y tope de vivienda de bajo costo', 'https://dgii.gov.do/contribuyentesRegistrados/personasJuridicas/fiduciaria/Paginas/bonoVivienda.aspx'],
      ['Ley 30-26 y el mercado inmobiliario (VSP)', 'https://vsp.com.do/blog/ley-30-26-y-el-mercado-inmobiliario-dominicano-comprar-vender-o-esperar-a-2027/'],
      ['Costos de compra de inmuebles en 2026', 'https://www.republique-dominicaine.com/es/guias/costos-de-compra-inmueble-republica-dominicana-2026/'],
      ['Ley 30-26 y el régimen CONFOTUR (inmobiliario.do)', 'https://inmobiliario.do/la-ley-30-26-introduce-una-restriccion-que-toca-el-corazon-del-modelo-confotur/'],
    ],
    rel: ['comprar-desde-el-exterior', 'vivienda-de-bajo-costo-bono'],
  },
  {
    slug: 'comprar-desde-el-exterior',
    titulo: 'Cómo comprar una propiedad en República Dominicana desde el exterior',
    corto: 'Comprar desde el exterior',
    desc: 'Los pasos para comprar un apartamento o una casa en República Dominicana viviendo en Estados Unidos, España u otro país, sin perder su dinero.',
    claves: [
      'No hay restricciones para que un dominicano en el exterior o un extranjero compre una propiedad.',
      'Antes de pagar, pida la certificación del estado jurídico del inmueble en el Registro de Títulos.',
      'La propiedad es suya cuando el Registro de Títulos emite el certificado de título a su nombre.',
    ],
    secciones: [
      { h: '1. Elija la propiedad y visítela', p: ['Vea fotos, videos y el plan de pagos. Si no puede viajar, pida una visita por videollamada y que le muestren el inmueble completo, la calle y el sector.'] },
      { h: '2. Verifique el título antes de pagar', p: [
        'Su abogado debe pedir al Registro de Títulos la certificación del estado jurídico del inmueble: muestra quién es el dueño y si tiene hipotecas, embargos u otras cargas. También conviene que un agrimensor confirme que el inmueble coincide con el plano y con el título.',
        'Desconfíe de quien le pida dinero sin contrato ni garantías.',
      ] },
      { h: '3. Firme el contrato', p: ['La compraventa se hace con un contrato legalizado ante notario. Si no puede estar en el país, puede firmar a través de un poder; su abogado le indicará cómo legalizarlo donde usted vive.'] },
      { h: '4. Pague los impuestos', p: ['Con el contrato, el comprador paga el 3 % de transferencia en la DGII. Vea el detalle en la guía de impuestos.'] },
      { h: '5. Inscriba la propiedad a su nombre', p: ['Con el pago de la DGII, el contrato y el título anterior se depositan en el Registro de Títulos. Este cancela el título del vendedor y emite uno nuevo a su nombre. Desde ese momento, la propiedad es suya.'] },
    ],
    fuentes: [
      ['Guía para la compra de inmuebles (FC Abogados)', 'https://fc-abogados.com/pasos-a-seguir-en-una-compra-inmobiliaria-en-rep-dom/'],
      ['Debida diligencia en la compraventa (Pellerano & Herrera)', 'https://phlaw.com/debida-diligencia-en-la-compraventa-de-propiedades/'],
      ['DGII · Transferencia inmobiliaria', 'https://dgii.gov.do/servicios/Documents/Fideicomiso%20e%20Inmuebles/TRA-FyI-Transferencia-Inmobiliaria.pdf'],
    ],
    rel: ['impuestos-al-comprar', 'prestamo-hipotecario-desde-el-exterior'],
  },
  {
    slug: 'prestamo-hipotecario-desde-el-exterior',
    titulo: 'Préstamo hipotecario para dominicanos en el exterior',
    corto: 'Préstamo desde el exterior',
    desc: 'Qué piden los bancos dominicanos para financiar una vivienda a quien vive fuera del país, cuánto financian y cómo calcular su cuota.',
    claves: [
      'Varios bancos dominicanos atienden a la diáspora desde oficinas en el exterior.',
      'Algunos financian hasta el 80 % del valor; el resto es su inicial.',
      'Calcule su cuota con la tasa promedio publicada por la Superintendencia de Bancos.',
    ],
    secciones: [
      { h: 'Quién presta a la diáspora', p: ['Bancos como Banreservas tienen oficinas de representación en ciudades como Nueva York, Madrid y Miami, donde gestionan préstamos hipotecarios para dominicanos que viven fuera. Otras entidades tienen programas para no residentes.'] },
      { h: 'Documentos que suelen pedir', l: [
        'Pasaporte y cédula dominicana, si la tiene.',
        'Documentos de su residencia en el exterior.',
        'Prueba de ingresos: cartas de trabajo, declaraciones de impuestos o estados de cuenta.',
        'Contrato de compraventa y tasación del inmueble.',
      ], p: ['Cada banco tiene su lista; confírmela con el ejecutivo antes de reunir los papeles.'] },
      { h: 'Cuánto financian y la inicial', p: ['Algunos bancos aprueban hasta el 80 % del valor del inmueble. El 20 % restante, más los impuestos y gastos de cierre, lo pone usted. En proyectos en planos, la inicial se paga en cuotas durante la construcción y el préstamo cubre lo que queda contra entrega.'] },
      { h: 'Cómo calcular su cuota', p: ['La cuota mensual se calcula con la fórmula K · r / (1 − (1 + r)^−n): K es el monto prestado, r la tasa anual dividida entre 12 y n el número de meses. En cada propiedad de Soy Dueño la calculamos con la tasa promedio que publica la Superintendencia de Bancos, en dólares o en pesos.'] },
    ],
    fuentes: [
      ['Banreservas · Préstamos hipotecarios', 'https://banreservas.com/personal/prestamos/prestamos-hipotecarios'],
      ['Banreservas y la diáspora (elDinero)', 'https://eldinero.com.do/?p=343144'],
      ['Banco Ademi · Requisitos de préstamos hipotecarios', 'https://bancoademi.com.do/media/1853/prestamos-hipotecarios.pdf'],
      ['Financiamiento de hasta 80 % para la diáspora (El Nuevo Diario)', 'https://elnuevodiario.com.do/banco-popular-digo-network-lanzan-portal-inmobiliario-encasa-do/'],
    ],
    rel: ['comprar-desde-el-exterior', 'impuestos-al-comprar'],
  },
  {
    slug: 'comprar-en-planos-fideicomiso',
    titulo: 'Comprar en planos: qué es el fideicomiso y cómo protegerse',
    corto: 'Comprar en planos y fideicomiso',
    desc: 'Ventajas de comprar un apartamento en planos en República Dominicana, cómo funciona el fideicomiso de la Ley 189-11 y qué revisar antes de separar.',
    claves: [
      'En planos el precio suele ser menor y la inicial se paga en cuotas durante la obra.',
      'Con fideicomiso, su dinero lo administra una fiduciaria y se entrega al constructor según el avance.',
      'No basta con que el anuncio diga «fideicomiso»: pida el contrato y los permisos.',
    ],
    secciones: [
      { h: 'Por qué comprar en planos', p: ['Al comprar antes de que se construya, el precio suele ser más bajo que al terminar la obra, y la inicial se divide en cuotas hasta la entrega. El riesgo es que la obra se atrase o no se termine; por eso importa cómo se protege su dinero.'] },
      { h: 'Qué es el fideicomiso', p: [
        'La Ley 189-11 creó el fideicomiso inmobiliario: el terreno y el dinero de los compradores pasan a un patrimonio separado que administra una fiduciaria, normalmente ligada a un banco. Ese dinero se entrega al constructor a medida que avanza la obra, según metas pactadas.',
        'Así, el cumplimiento no depende solo de la palabra del constructor, sino de la supervisión de la fiduciaria.',
      ] },
      { h: 'Qué revisar antes de separar', l: [
        'El contrato del fideicomiso y el nombre de la fiduciaria.',
        'Los permisos de construcción, municipales y ambientales.',
        'El título del terreno y su estado jurídico.',
        'El plan de pagos por escrito y la fecha de entrega.',
        'Que los pagos se hagan a la cuenta del fideicomiso, no a una persona.',
      ], p: ['Se han dado casos de proyectos anunciados con la protección del fideicomiso sin tener los permisos. Verifíquelo siempre con su abogado.'] },
    ],
    fuentes: [
      ['Ley 189-11 para el Desarrollo del Mercado Hipotecario y el Fideicomiso', 'https://sb.gob.do/media/b21lbghf/0-ley-189-11-sin-enlaces.pdf'],
      ['El fideicomiso inmobiliario (FC Abogados)', 'https://fc-abogados.com/el-fideicomiso-inmobiliario-y-el-regimen-de-confotur-en-el-derecho-dominicano/'],
      ['Comprar una vivienda en planos (elDinero)', 'https://eldinero.com.do/341286/comprar-una-vivienda-en-planos-que-debe-tomar-en-cuenta/'],
      ['Estafas inmobiliarias y fideicomiso (Acento)', 'https://acento.com.do/opinion/estafas-inmobiliarias-en-punta-cana-9464019.html'],
    ],
    rel: ['vivienda-de-bajo-costo-bono', 'comprar-desde-el-exterior'],
  },
  {
    slug: 'vivienda-de-bajo-costo-bono',
    titulo: 'Vivienda de bajo costo y Bono ITBIS en 2026',
    corto: 'Vivienda de bajo costo y bono',
    desc: 'El tope de vivienda de bajo costo para 2026, quién puede recibir el Bono ITBIS y cómo se usa para pagar la inicial.',
    claves: [
      'En 2026, una vivienda de bajo costo cuesta hasta RD$5,450,851.12.',
      'El bono devuelve el ITBIS pagado en la construcción y sirve como parte de la inicial.',
      'Es solo para la primera y única vivienda, en un proyecto calificado por el INVI.',
    ],
    secciones: [
      { h: 'El tope para 2026', p: ['La DGII ajusta cada año por inflación el precio máximo de una vivienda de bajo costo. Para 2026 es RD$5,450,851.12. En Soy Dueño marcamos con una nota las propiedades cuyo precio queda dentro de ese tope.'] },
      { h: 'Qué es el Bono ITBIS', p: ['Es una compensación del ITBIS que se pagó al construir proyectos de vivienda de bajo costo desarrollados en fideicomiso. Se puede usar como completivo de la inicial o como abono al capital del préstamo.'] },
      { h: 'Quién puede recibirlo', l: [
        'Quien compra su primera y única vivienda.',
        'En un proyecto calificado como vivienda de bajo costo por el Instituto Nacional de la Vivienda (INVI) y registrado en la DGII.',
        'Inscrito en el Registro Nacional de Contribuyentes (RNC).',
      ] },
      { h: 'Cómo se solicita', p: ['No lo pide usted directamente: lo solicita la fiduciaria que administra el fideicomiso del proyecto, en nombre de cada comprador. Pregunte al constructor si el proyecto está calificado y registrado antes de separar.'] },
    ],
    fuentes: [
      ['DGII · Bono Vivienda', 'https://dgii.gov.do/contribuyentesRegistrados/personasJuridicas/fiduciaria/Paginas/bonoVivienda.aspx'],
      ['DGII · Guía del contribuyente: Bono de Vivienda de Bajo Costo', 'https://dgii.gov.do/publicacionesOficiales/bibliotecaVirtual/contribuyentes/fideicomiso/Documents/2-Guia-26%20Bono%20de%20Vivienda%20de%20Bajo%20costo.pdf'],
      ['Ley 338-21 (DGII)', 'https://dgii.gov.do/legislacion/leyesTributarias/Documents/Otras%20Leyes%20de%20Inter%C3%A9s/338-21.pdf'],
    ],
    rel: ['comprar-en-planos-fideicomiso', 'impuestos-al-comprar'],
  },
];
