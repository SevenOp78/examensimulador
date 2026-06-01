# Default questions at UNAM admission level
# Each subject has 6-8 questions; some include graphics (image_url) in lesser amount

DEFAULT_QUESTIONS = [
    # ============= MATEMÁTICAS =============
    {
        "subject": "matematicas",
        "statement": "La pendiente de la recta tangente a la gráfica de una función en un punto dado se obtiene mediante:",
        "options": [
            "La integral indefinida de la función evaluada en el punto.",
            "La derivada de la función evaluada en el punto.",
            "El límite de la función cuando x tiende a infinito.",
            "La segunda derivada de la función en el punto.",
        ],
        "correct_index": 1,
        "explanation": "Geométricamente, f'(a) representa la pendiente de la recta tangente a la gráfica de f en x = a."
    },
    {
        "subject": "matematicas",
        "statement": "¿Cuál es el valor de x que satisface la ecuación 2x² - 8x + 6 = 0?",
        "options": ["x = 1 y x = 3", "x = 2 y x = 4", "x = -1 y x = -3", "x = 0 y x = 4"],
        "correct_index": 0,
        "explanation": "Factorizando: 2(x-1)(x-3)=0, entonces x=1 o x=3."
    },
    {
        "subject": "matematicas",
        "statement": "Si log₂(x) = 5, entonces el valor de x es:",
        "options": ["10", "25", "32", "64"],
        "correct_index": 2,
        "explanation": "log₂(x)=5 implica x = 2^5 = 32."
    },
    {
        "subject": "matematicas",
        "statement": "El área de un triángulo con vértices en A(0,0), B(4,0) y C(0,3) es:",
        "options": ["5 u²", "6 u²", "7 u²", "12 u²"],
        "correct_index": 1,
        "explanation": "Área = (base × altura)/2 = (4×3)/2 = 6 u²."
    },
    {
        "subject": "matematicas",
        "statement": "La gráfica corresponde a la función mostrada. ¿Cuál es su dominio?",
        "options": ["ℝ", "ℝ - {0}", "[0, ∞)", "(-∞, 0]"],
        "correct_index": 2,
        "explanation": "La función representada es f(x)=√x, cuyo dominio es [0, ∞).",
        "image_url": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Square_root_0_25.svg/320px-Square_root_0_25.svg.png"
    },
    {
        "subject": "matematicas",
        "statement": "El límite de (sen x)/x cuando x tiende a 0 es:",
        "options": ["0", "1", "∞", "No existe"],
        "correct_index": 1,
        "explanation": "Es un límite notable: lim x→0 (sen x)/x = 1."
    },
    {
        "subject": "matematicas",
        "statement": "Si una circunferencia tiene radio 5, ¿cuál es su área?",
        "options": ["10π", "25π", "5π", "50π"],
        "correct_index": 1,
        "explanation": "A = π r² = π(5)² = 25π."
    },

    # ============= ESPAÑOL =============
    {
        "subject": "espanol",
        "statement": "Identifica la oración que contiene un complemento directo:",
        "options": [
            "Ana corre rápidamente.",
            "El niño come una manzana.",
            "Llueve en la ciudad.",
            "El sol brilla intensamente.",
        ],
        "correct_index": 1,
        "explanation": "‘Una manzana’ es el objeto directo del verbo ‘come’."
    },
    {
        "subject": "espanol",
        "statement": "¿Qué figura retórica predomina en el verso “La luna llora en el silencio de la noche”?",
        "options": ["Hipérbole", "Personificación", "Metonimia", "Sinestesia"],
        "correct_index": 1,
        "explanation": "Se atribuye una acción humana (‘llora’) a un objeto inanimado (la luna)."
    },
    {
        "subject": "espanol",
        "statement": "El antónimo más adecuado para la palabra ‘efímero’ es:",
        "options": ["Breve", "Eterno", "Pasajero", "Fugaz"],
        "correct_index": 1,
        "explanation": "‘Efímero’ significa de corta duración; su antónimo es ‘eterno’."
    },
    {
        "subject": "espanol",
        "statement": "¿Cuál de los siguientes autores pertenece al movimiento del Realismo mágico?",
        "options": ["Pablo Neruda", "Gabriel García Márquez", "Federico García Lorca", "Octavio Paz"],
        "correct_index": 1,
        "explanation": "García Márquez es uno de los máximos exponentes del realismo mágico."
    },
    {
        "subject": "espanol",
        "statement": "Selecciona la opción que contiene una palabra esdrújula:",
        "options": ["Camino", "Música", "Reloj", "Cantar"],
        "correct_index": 1,
        "explanation": "‘Música’ acentúa la antepenúltima sílaba: esdrújula."
    },
    {
        "subject": "espanol",
        "statement": "El uso correcto del punto y coma se observa en:",
        "options": [
            "Llegué tarde; tenía mucho tráfico.",
            "Llegué; tarde tenía mucho tráfico.",
            "Llegué, tarde; tenía; tráfico.",
            "Llegué tarde tenía mucho tráfico;",
        ],
        "correct_index": 0,
        "explanation": "El punto y coma separa dos oraciones independientes pero relacionadas."
    },

    # ============= HISTORIA =============
    {
        "subject": "historia",
        "statement": "¿En qué año inició la Revolución Mexicana?",
        "options": ["1810", "1857", "1910", "1917"],
        "correct_index": 2,
        "explanation": "La Revolución Mexicana inició el 20 de noviembre de 1910."
    },
    {
        "subject": "historia",
        "statement": "El movimiento de Independencia de México fue iniciado por:",
        "options": ["José María Morelos", "Miguel Hidalgo", "Vicente Guerrero", "Benito Juárez"],
        "correct_index": 1,
        "explanation": "Miguel Hidalgo dio el Grito de Dolores el 16 de septiembre de 1810."
    },
    {
        "subject": "historia",
        "statement": "La Constitución Política de los Estados Unidos Mexicanos vigente fue promulgada en:",
        "options": ["1857", "1910", "1917", "1929"],
        "correct_index": 2,
        "explanation": "La Constitución actual fue promulgada el 5 de febrero de 1917 en Querétaro."
    },
    {
        "subject": "historia",
        "statement": "La cultura prehispánica que construyó Teotihuacán es conocida como:",
        "options": ["Mexica", "Maya", "Teotihuacana", "Tolteca"],
        "correct_index": 2,
        "explanation": "Aunque su origen exacto sigue en estudio, la cultura se denomina teotihuacana."
    },
    {
        "subject": "historia",
        "statement": "La Primera Guerra Mundial terminó en el año:",
        "options": ["1914", "1918", "1939", "1945"],
        "correct_index": 1,
        "explanation": "Finalizó el 11 de noviembre de 1918 con el armisticio de Compiègne."
    },
    {
        "subject": "historia",
        "statement": "La caída del Muro de Berlín ocurrió en:",
        "options": ["1969", "1979", "1989", "1991"],
        "correct_index": 2,
        "explanation": "El Muro cayó el 9 de noviembre de 1989."
    },

    # ============= FÍSICA =============
    {
        "subject": "fisica",
        "statement": "Un objeto se mueve con aceleración constante de 2 m/s². ¿Cuál será su velocidad después de 5 s si parte del reposo?",
        "options": ["5 m/s", "7 m/s", "10 m/s", "25 m/s"],
        "correct_index": 2,
        "explanation": "v = a·t = 2(5) = 10 m/s."
    },
    {
        "subject": "fisica",
        "statement": "La segunda ley de Newton establece que:",
        "options": [
            "Todo cuerpo permanece en reposo o en MRU si no actúa una fuerza sobre él.",
            "La fuerza es igual a la masa por la aceleración.",
            "A toda acción corresponde una reacción de igual magnitud y sentido contrario.",
            "La energía no se crea ni se destruye.",
        ],
        "correct_index": 1,
        "explanation": "F = m·a es la formulación matemática de la segunda ley de Newton."
    },
    {
        "subject": "fisica",
        "statement": "¿Cuál es la unidad del Sistema Internacional para la energía?",
        "options": ["Newton", "Joule", "Watt", "Pascal"],
        "correct_index": 1,
        "explanation": "El Joule (J) es la unidad de energía y trabajo en el SI."
    },
    {
        "subject": "fisica",
        "statement": "Una onda tiene frecuencia de 50 Hz y longitud de onda de 4 m. Su velocidad de propagación es:",
        "options": ["100 m/s", "150 m/s", "200 m/s", "250 m/s"],
        "correct_index": 2,
        "explanation": "v = f·λ = 50·4 = 200 m/s."
    },
    {
        "subject": "fisica",
        "statement": "La fuerza eléctrica entre dos cargas se describe mediante la ley de:",
        "options": ["Ohm", "Faraday", "Coulomb", "Ampère"],
        "correct_index": 2,
        "explanation": "F = k·q₁·q₂/r² es la ley de Coulomb."
    },
    {
        "subject": "fisica",
        "statement": "Si la masa de un cuerpo es 10 kg y la gravedad 9.8 m/s², su peso es:",
        "options": ["9.8 N", "10 N", "98 N", "980 N"],
        "correct_index": 2,
        "explanation": "P = m·g = 10·9.8 = 98 N."
    },

    # ============= QUÍMICA =============
    {
        "subject": "quimica",
        "statement": "El símbolo químico del oro es:",
        "options": ["Or", "Au", "Ag", "Go"],
        "correct_index": 1,
        "explanation": "Au proviene del latín ‘aurum’."
    },
    {
        "subject": "quimica",
        "statement": "¿Cuál es el número atómico del carbono?",
        "options": ["4", "6", "8", "12"],
        "correct_index": 1,
        "explanation": "El carbono tiene 6 protones, por lo tanto Z=6."
    },
    {
        "subject": "quimica",
        "statement": "La fórmula química del agua es:",
        "options": ["HO", "H₂O", "H₂O₂", "OH₂"],
        "correct_index": 1,
        "explanation": "Dos átomos de hidrógeno y uno de oxígeno: H₂O."
    },
    {
        "subject": "quimica",
        "statement": "Una solución con pH = 3 es:",
        "options": ["Ácida", "Neutra", "Básica", "Alcalina"],
        "correct_index": 0,
        "explanation": "pH < 7 indica solución ácida."
    },
    {
        "subject": "quimica",
        "statement": "El enlace entre Na y Cl en el NaCl es de tipo:",
        "options": ["Covalente polar", "Covalente no polar", "Iónico", "Metálico"],
        "correct_index": 2,
        "explanation": "Por la gran diferencia de electronegatividad, se forma un enlace iónico."
    },
    {
        "subject": "quimica",
        "statement": "La tabla periódica está organizada principalmente por:",
        "options": [
            "Masa atómica creciente.",
            "Número atómico creciente.",
            "Densidad creciente.",
            "Punto de fusión creciente.",
        ],
        "correct_index": 1,
        "explanation": "Mendeléyev la organizó por masa, pero la tabla moderna se ordena por número atómico (Moseley)."
    },

    # ============= BIOLOGÍA =============
    {
        "subject": "biologia",
        "statement": "El organelo encargado de la producción de energía en la célula es:",
        "options": ["Núcleo", "Ribosoma", "Mitocondria", "Aparato de Golgi"],
        "correct_index": 2,
        "explanation": "En la mitocondria se realiza la respiración celular y se produce ATP."
    },
    {
        "subject": "biologia",
        "statement": "La molécula portadora de la información genética es:",
        "options": ["Proteína", "ARN mensajero", "ADN", "Lípidos"],
        "correct_index": 2,
        "explanation": "El ADN almacena la información hereditaria en la mayoría de los seres vivos."
    },
    {
        "subject": "biologia",
        "statement": "El proceso por el cual las plantas producen su propio alimento se llama:",
        "options": ["Respiración", "Fotosíntesis", "Fermentación", "Transpiración"],
        "correct_index": 1,
        "explanation": "Las plantas usan CO₂, agua y luz solar para producir glucosa."
    },
    {
        "subject": "biologia",
        "statement": "Los seres vivos que se alimentan de materia orgánica muerta se llaman:",
        "options": ["Productores", "Consumidores", "Descomponedores", "Herbívoros"],
        "correct_index": 2,
        "explanation": "Descomponedores como bacterias y hongos reciclan la materia orgánica."
    },
    {
        "subject": "biologia",
        "statement": "El padre de la teoría de la evolución por selección natural es:",
        "options": ["Mendel", "Darwin", "Pasteur", "Lamarck"],
        "correct_index": 1,
        "explanation": "Charles Darwin publicó ‘El origen de las especies’ en 1859."
    },
    {
        "subject": "biologia",
        "statement": "El sistema encargado del transporte de oxígeno en el cuerpo humano es:",
        "options": ["Digestivo", "Respiratorio", "Circulatorio", "Nervioso"],
        "correct_index": 2,
        "explanation": "El sistema circulatorio transporta oxígeno mediante la sangre."
    },

    # ============= GEOGRAFÍA =============
    {
        "subject": "geografia",
        "statement": "El río más largo del mundo es:",
        "options": ["Amazonas", "Nilo", "Yangtsé", "Misisipi"],
        "correct_index": 1,
        "explanation": "El Nilo tiene aproximadamente 6,650 km (algunas fuentes ubican al Amazonas similar)."
    },
    {
        "subject": "geografia",
        "statement": "La capital de Australia es:",
        "options": ["Sídney", "Melbourne", "Canberra", "Perth"],
        "correct_index": 2,
        "explanation": "Canberra es la capital, no Sídney."
    },
    {
        "subject": "geografia",
        "statement": "México limita al sur con:",
        "options": ["Estados Unidos y Guatemala", "Guatemala y Belice", "Belice y Honduras", "Cuba y Guatemala"],
        "correct_index": 1,
        "explanation": "Al sur, México colinda con Guatemala y Belice."
    },
    {
        "subject": "geografia",
        "statement": "La placa tectónica sobre la que se asienta gran parte de México es:",
        "options": ["Placa de Nazca", "Placa Norteamericana", "Placa Africana", "Placa Euroasiática"],
        "correct_index": 1,
        "explanation": "México está principalmente sobre la placa Norteamericana."
    },
    {
        "subject": "geografia",
        "statement": "El meridiano de Greenwich corresponde a la longitud:",
        "options": ["0°", "90°", "180°", "45°"],
        "correct_index": 0,
        "explanation": "Es el meridiano de referencia con longitud 0°."
    },
    {
        "subject": "geografia",
        "statement": "El continente con mayor población del mundo es:",
        "options": ["África", "América", "Asia", "Europa"],
        "correct_index": 2,
        "explanation": "Asia concentra cerca del 60% de la población mundial."
    },
]
