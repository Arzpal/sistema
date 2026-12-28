const META = { kcal: 2150, prot: 140, agua: 8, pesoMeta: 70, sueno: [7, 9] };
const SEMANA = { 1: 'fuerza', 2: 'cardio', 3: 'fuerza', 4: 'cardio', 5: 'fuerza', 6: 'cardio', 0: 'descanso' };
const FUERZA = [
  { id: 'sent', n: 'Sentadilla', series: [3, 4], r: 12, u: 'reps', paso: 1, tip: 'Baja lento en 3 segundos, talones pegados al piso.' },
  { id: 'flex', n: 'Flexiones', series: [3, 4], r: 8, u: 'reps', paso: 1, tip: 'Guarda 2 o 3 en el tanque. Si se rompe la forma, apoya las manos en una mesa.' },
  { id: 'remo', n: 'Remo con banda', series: [3, 4], r: 12, u: 'reps', paso: 1, tip: 'Banda en los pies o en una puerta firme. Junta los omóplatos al final.' },
  { id: 'rum', n: 'Peso muerto con banda', series: [3, 3], r: 12, u: 'reps', paso: 1, tip: 'Pisa la banda, cadera hacia atrás y espalda recta.' },
  { id: 'press', n: 'Press de hombro con banda', series: [3, 3], r: 10, u: 'reps', paso: 1, tip: 'Aprieta el abdomen y no arquees la espalda.' },
  { id: 'aper', n: 'Apertura de banda', series: [2, 3], r: 15, u: 'reps', paso: 1, tip: 'Brazos rectos al frente, abre hasta tocar el pecho con la banda.' },
  { id: 'plan', n: 'Plancha', series: [3, 3], r: 30, u: 's', paso: 5, tip: 'Glúteos y abdomen apretados, respira.' }
];
const CARDIO_MIN = [40, 45, 50, 60];
const CARDIO_TIP = {
  2: 'Caminata rápida: puedes hablar, pero no cantar.',
  4: 'Caminata con subidas: busca escaleras o una cuesta y haz 8 subidas de 1 minuto. Baja caminando.',
  6: 'Caminata larga y cómoda.'
};
const MINIMA = [
  { id: 'msent', n: 'Sentadilla', r: 15, u: 'reps' },
  { id: 'mflex', n: 'Flexiones', r: 8, u: 'reps' },
  { id: 'mcam', n: 'Caminar', r: 5, u: 'min' }
];
const COMIDAS = [
  ['Arroz blanco', '1 taza', 205, 4, 45, 0, 'Base'],
  ['Papa sancochada', '1 mediana', 130, 3, 30, 0, 'Base'],
  ['Papas fritas', '1 porción', 375, 4, 48, 18, 'Base'],
  ['Camote sancochado', '1 mediano', 135, 2, 31, 0, 'Base'],
  ['Yuca sancochada', '1 trozo', 190, 2, 45, 0, 'Base'],
  ['Pan francés', '1 unidad', 85, 3, 17, 0, 'Base'],
  ['Avena en agua', '1 taza', 155, 5, 27, 3, 'Base'],
  ['Quinua cocida', '1 taza', 220, 8, 39, 4, 'Base'],
  ['Lentejas', '1 taza', 230, 18, 40, 1, 'Base'],
  ['Frejoles', '1 taza', 240, 15, 42, 1, 'Base'],
  ['Pechuga a la plancha', '150 g', 250, 46, 0, 5, 'Proteína'],
  ['Pollo guisado con piel', '1 presa', 290, 30, 0, 18, 'Proteína'],
  ['Pescado frito', '1 filete', 300, 30, 12, 14, 'Proteína'],
  ['Atún en agua', '1 lata', 125, 27, 0, 1, 'Proteína'],
  ['Huevo sancochado', '1 unidad', 72, 6, 0, 5, 'Proteína'],
  ['Huevo frito', '1 unidad', 95, 6, 0, 8, 'Proteína'],
  ['Yogur griego natural', '170 g', 120, 16, 7, 3, 'Proteína'],
  ['Queso fresco', '1 tajada', 80, 5, 1, 6, 'Proteína'],
  ['Proteína en polvo', '1 scoop', 120, 24, 3, 1, 'Proteína'],
  ['Pollo a la brasa, 1/4 solo', '1 cuarto', 450, 45, 2, 29, 'Plato'],
  ['Pollo a la brasa, 1/4 con papas', '1 plato', 950, 50, 65, 54, 'Plato'],
  ['Pollo a la brasa, 1/8 con papas', '1 plato', 650, 28, 55, 35, 'Plato'],
  ['Lomo saltado', '1 plato', 850, 40, 95, 34, 'Plato'],
  ['Ají de gallina con arroz', '1 plato', 750, 35, 80, 32, 'Plato'],
  ['Arroz con pollo', '1 plato', 700, 38, 80, 25, 'Plato'],
  ['Arroz chaufa de pollo', '1 plato', 800, 32, 105, 28, 'Plato'],
  ['Tallarines rojos con pollo', '1 plato', 690, 38, 90, 20, 'Plato'],
  ['Tallarines verdes con bistec', '1 plato', 850, 42, 85, 38, 'Plato'],
  ['Ceviche con camote y choclo', '1 plato', 380, 38, 45, 5, 'Plato'],
  ['Caldo de gallina', '1 plato', 450, 32, 45, 16, 'Plato'],
  ['Sopa casera', '1 plato', 180, 8, 25, 5, 'Plato'],
  ['Causa de pollo', '1 porción', 400, 15, 45, 18, 'Plato'],
  ['Papa a la huancaína', '1 porción', 380, 10, 38, 21, 'Plato'],
  ['Anticuchos con papa', '2 palitos', 450, 38, 30, 20, 'Plato'],
  ['Pan con pollo', '1 unidad', 380, 20, 38, 16, 'Plato'],
  ['Hamburguesa', '1 unidad', 600, 25, 50, 33, 'Plato'],
  ['Salchipapa', '1 porción', 800, 20, 75, 47, 'Plato'],
  ['Pizza', '1 tajada', 285, 12, 36, 10, 'Plato'],
  ['Ensalada sin aliño', '1 plato', 40, 2, 8, 0, 'Extra'],
  ['Palta', '1/2 unidad', 160, 2, 9, 15, 'Extra'],
  ['Plátano', '1 unidad', 105, 1, 27, 0, 'Extra'],
  ['Manzana', '1 unidad', 95, 0, 25, 0, 'Extra'],
  ['Mandarina', '1 unidad', 47, 1, 12, 0, 'Extra'],
  ['Aceite', '1 cucharada', 120, 0, 0, 14, 'Extra'],
  ['Mayonesa', '1 cucharada', 95, 0, 0, 10, 'Extra'],
  ['Galletas', '1 paquete', 220, 3, 30, 10, 'Extra'],
  ['Papitas en bolsa', '1 chica', 230, 3, 22, 15, 'Extra'],
  ['Helado', '1 bola', 200, 3, 24, 10, 'Extra'],
  ['Pepsi regular', '1 litro', 420, 0, 106, 0, 'Bebida'],
  ['Pepsi regular', '1 vaso', 105, 0, 26, 0, 'Bebida'],
  ['Pepsi Black', '1 litro', 0, 0, 0, 0, 'Bebida'],
  ['Pepsi Black', '1 vaso', 0, 0, 0, 0, 'Bebida'],
  ['Chicha morada con azúcar', '1 vaso', 110, 0, 27, 0, 'Bebida'],
  ['Leche', '1 vaso', 150, 8, 12, 8, 'Bebida'],
  ['Yogur bebible', '1 vaso', 170, 6, 28, 4, 'Bebida'],
  ['Café con 2 de azúcar', '1 taza', 35, 0, 9, 0, 'Bebida'],
  ['Cerveza', '330 ml', 145, 1, 12, 0, 'Bebida']
];
const MARCAS = [
  { id: 'peso', n: 'Peso', u: 'kg', menos: 1, meta: META.pesoMeta, cada: 7, tip: 'Al despertar y antes de comer, siempre igual. Puede moverse hasta 2 kg solo por agua y comida, así que fíjate en la línea.' },
  { id: 'flex', n: 'Flexiones seguidas', u: 'reps', meta: 30, cada: 14, tip: 'Para cuando la espalda se te caiga, aunque los brazos den para una más.' },
  { id: 'plan', n: 'Plancha', u: 's', meta: 120, cada: 14, tip: 'Se acaba cuando la cadera baja.' },
  { id: 'corre', n: 'Correr sin parar', u: 'min', meta: 20, cada: 14, tip: 'Trote suave, al ritmo en que todavía puedes hablar. Si duele una rodilla, camina.' },
  { id: 'sent', n: 'Sentadillas en 1 minuto', u: 'reps', meta: 40, cada: 28, tip: 'Baja hasta que el muslo quede paralelo al piso.' },
  { id: 'dos', n: '2 km', u: 'min', menos: 1, meta: 16, cada: 28, tip: 'Trotando, caminando o mezclado, lo que salga.' }
];
const PRUEBAS = [
  { id: 'flex', n: 'Flexiones seguidas', u: 'reps' },
  { id: 'plan', n: 'Plancha', u: 's' },
  { id: 'sent', n: 'Sentadillas en 1 minuto', u: 'reps' },
  { id: 'dos', n: '2 km', u: 'min', menos: true }
];
const RANGOS = [
  { r: 'E' },
  { r: 'D', flex: 20, plan: 45, sent: 30, dos: 20 },
  { r: 'C', flex: 28, plan: 75, sent: 38, dos: 16 },
  { r: 'B', flex: 36, plan: 100, sent: 45, dos: 13 },
  { r: 'A', flex: 45, plan: 130, sent: 52, dos: 11 },
  { r: 'S', flex: 55, plan: 180, sent: 58, dos: 9.5 }
];
const GRUPOS = {
  cuerpo: { n: 'Cuerpo', c: '#d90f63', o: '#97054a', f: '#ffe3ee', a: ['ejercicio', 'comida', 'sueno'] },
  casa: { n: 'Casa', c: '#ffb52e', o: '#c96f16', f: '#fff0d2', a: ['orden', 'casa', 'shiro'], tinta: 1 },
  crear: { n: 'Crear', c: '#2170ea', o: '#1546a8', f: '#dfebff', a: ['trabajo', 'proyectos', 'hobbies'] }
};
const AREAS = { ejercicio: { n: 'Ejercicio' }, comida: { n: 'Comida' }, sueno: { n: 'Sueño' }, orden: { n: 'Organización' }, casa: { n: 'Quehaceres' }, shiro: { n: 'Shiro' }, trabajo: { n: 'Trabajo' }, proyectos: { n: 'Proyectos' }, hobbies: { n: 'Hobbies' } };
const grupoDe = a => Object.keys(GRUPOS).find(g => GRUPOS[g].a.includes(a));
const STATS = [
  { id: 'fuerza', n: 'Fuerza', a: ['ejercicio'] }, { id: 'vitalidad', n: 'Vitalidad', a: ['comida', 'sueno'] }, { id: 'enfoque', n: 'Enfoque', a: ['trabajo'] },
  { id: 'creatividad', n: 'Creatividad', a: ['proyectos', 'hobbies'] }, { id: 'hogar', n: 'Hogar', a: ['orden', 'casa', 'shiro'] }
];
const BROTES = [{ niv: 1, n: 'Brote' }, { niv: 3, n: 'Hojas nuevas' }, { niv: 7, n: 'Capullo' }, { niv: 13, n: 'Primera flor' }, { niv: 22, n: 'Ramo' }, { niv: 34, n: 'Flor de sol' }];
const OBJETOS = {
  petalos: { t: 'ambiente', n: 'Pétalos', d: 3 }, mar: { t: 'fondo', n: 'Costa Verde', d: 7 }, mariposas: { t: 'ambiente', n: 'Mariposas', d: 14 }, bosque: { t: 'fondo', n: 'Bosque', d: 21 },
  luces: { t: 'ambiente', n: 'Luciérnagas', d: 30 }, ciudad: { t: 'fondo', n: 'Ciudad', d: 45 }, cometas: { t: 'ambiente', n: 'Cometas', d: 60 }, cosmos: { t: 'fondo', n: 'Cosmos', d: 100 }
};
const PREMIOS = [{ id: 'rappi', n: 'Pedir algo por Rappi', p: 350, o: 0 }, { id: 'juego', n: 'Comprarme un juego', p: 1400, o: 1 }, { id: 'gusto', n: 'Una compra estúpida mediana, sin culpa', p: 3200, o: 2 }];
const FRASES = ['Ya, ¿con qué empezamos?', 'Si hoy no das para todo escoge dos cosas y listo, mañana vemos.', '¿Ya tomaste agua? Pregunto nomás.', 'Un humilde servidor cree que hoy sale.', 'Shiro ya te está mirando, tú sabrás.', 'Haz la más fácil primero, que después la otra ya no pesa tanto.', 'Bien ahí, sigue nomás.', 'Ponte una canción y le metemos a la siguiente.'];
const FRASES_CAIDO = ['Dame un segundo... ya estoy.', 'Ayer no salió, ya fue. ¿Con cuál empezamos?', 'Uf. Ya, una facilita y me paro.'];
const MOMENTOS = { m: 'Al despertar', d: 'Durante el día', n: 'En la noche' };
const ESFUERZO = { 1: 8, 2: 15, 3: 25 };
const TODOS = [0, 1, 2, 3, 4, 5, 6];
const HABITOS = [
  { id: 'cama', n: 'Tender la cama', a: 'orden', m: 'm', e: 1, f: { t: 'dias', d: TODOS } },
  { id: 'shcome', n: 'Darle de comer', a: 'shiro', m: 'd', e: 2, v: 3, f: { t: 'dias', d: TODOS } },
  { id: 'shlugar', n: 'Llevarlo a su lugar después de comer', a: 'shiro', m: 'd', e: 2, v: 3, f: { t: 'dias', d: TODOS } },
  { id: 'shjuego', n: 'Jugar y enseñarle algo 10 minutos', a: 'shiro', m: 'd', e: 2, f: { t: 'dias', d: TODOS } },
  { id: 'shagua', n: 'Agua fresca y espacio limpio', a: 'shiro', m: 'm', e: 1, f: { t: 'dias', d: TODOS } },
  { id: 'shpelo', n: 'Cepillarlo', a: 'shiro', m: 'n', e: 1, f: { t: 'cada', n: 2 } },
  { id: 'shvet', n: 'Revisar sus vacunas y desparasitación', a: 'shiro', m: 'd', e: 1, f: { t: 'cada', n: 14 } },
  { id: 'bloque', n: 'Terminar mi bloque principal de trabajo', a: 'trabajo', m: 'd', e: 3, f: { t: 'dias', d: [1, 2, 3, 4, 5, 6] } },
  { id: 'cuarto', n: 'Ordenar mi cuarto', a: 'orden', m: 'd', e: 2, f: { t: 'cada', n: 3 } },
  { id: 'ropa', n: 'Lavar mi ropa', a: 'casa', m: 'd', e: 2, f: { t: 'cada', n: 7 } },
  { id: 'pantalla', n: 'Dejar las pantallas 30 min antes de dormir', a: 'sueno', m: 'n', e: 2, f: { t: 'dias', d: TODOS } },
  { id: 'proyecto', n: 'Media hora en un proyecto propio', a: 'proyectos', m: 'd', e: 2, f: { t: 'semana', n: 2 } },
  { id: 'piano', n: 'Aprender piano', a: 'hobbies', m: 'n', e: 2, min: 30, f: { t: 'semana', n: 3 } },
  { id: 'dibujo', n: 'Aprender a dibujar', a: 'hobbies', m: 'n', e: 2, min: 30, f: { t: 'semana', n: 3 } },
  { id: 'jugar', n: 'Jugar', a: 'hobbies', m: 'n', e: 1, min: 30, f: { t: 'semana', n: 3 } }
];
const IDEAS = [
  { n: 'Cambiar las sábanas', a: 'casa', m: 'd', e: 2, f: { t: 'cada', n: 14 } },
  { n: 'Lavar los platos', a: 'casa', m: 'n', e: 1, f: { t: 'dias', d: TODOS } },
  { n: 'Limpiar mi escritorio', a: 'orden', m: 'd', e: 1, f: { t: 'cada', n: 4 } },
  { n: 'Preparar comida para dos días', a: 'comida', m: 'd', e: 3, f: { t: 'semana', n: 2 } },
  { n: 'Revisar el plan de mañana', a: 'orden', m: 'n', e: 1, f: { t: 'dias', d: [0, 1, 2, 3, 4, 5] } },
  { n: 'Estirar 5 minutos', a: 'ejercicio', m: 'n', e: 1, f: { t: 'dias', d: TODOS } },
  { n: 'Ver una serie o película', a: 'hobbies', m: 'n', e: 1, f: { t: 'semana', n: 1 } },
  { n: 'Ver a mi familia o amigos', a: 'hobbies', m: 'd', e: 2, f: { t: 'semana', n: 1 } }
];
