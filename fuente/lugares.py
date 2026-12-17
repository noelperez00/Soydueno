# Provincias, municipios y sectores conocidos. Genera ../public/lugares.js
import json
P={
'Azua':'Azua|Estebanía|Guayabal|Las Charcas|Las Yayas de Viajama|Padre Las Casas|Peralta|Pueblo Viejo|Sabana Yegua|Tábara Arriba',
'Bahoruco':'Galván|Los Ríos|Neiba|Tamayo|Villa Jaragua',
'Barahona':'Barahona|Cabral|El Peñón|Enriquillo|Fundación|Jaquimeyes|La Ciénaga|Las Salinas|Paraíso|Polo|Vicente Noble',
'Dajabón':'Dajabón|El Pino|Loma de Cabrera|Partido|Restauración',
'Distrito Nacional':'Santo Domingo',
'Duarte':'Arenoso|Castillo|Hostos|Las Guáranas|Pimentel|San Francisco de Macorís|Villa Riva',
'El Seibo':'El Seibo|Miches',
'Elías Piña':'Bánica|Comendador|El Llano|Hondo Valle|Juan Santiago|Pedro Santana',
'Espaillat':'Cayetano Germosén|Gaspar Hernández|Jamao al Norte|Moca|San Víctor',
'Hato Mayor':'El Valle|Hato Mayor|Sabana de la Mar',
'Hermanas Mirabal':'Salcedo|Tenares|Villa Tapia',
'Independencia':'Cristóbal|Duvergé|Jimaní|La Descubierta|Mella|Postrer Río',
'La Altagracia':'Higüey|San Rafael del Yuma',
'La Romana':'Guaymate|La Romana|Villa Hermosa',
'La Vega':'Constanza|Jarabacoa|Jima Abajo|La Vega',
'María Trinidad Sánchez':'Cabrera|El Factor|Nagua|Río San Juan',
'Monseñor Nouel':'Bonao|Maimón|Piedra Blanca',
'Monte Cristi':'Castañuelas|Guayubín|Las Matas de Santa Cruz|Monte Cristi|Pepillo Salcedo|Villa Vásquez',
'Monte Plata':'Bayaguana|Monte Plata|Peralvillo|Sabana Grande de Boyá|Yamasá',
'Pedernales':'Oviedo|Pedernales',
'Peravia':'Baní|Matanzas|Nizao',
'Puerto Plata':'Altamira|Guananico|Imbert|Los Hidalgos|Luperón|Puerto Plata|Sosúa|Villa Isabela|Villa Montellano',
'Samaná':'Las Terrenas|Samaná|Sánchez',
'San Cristóbal':'Bajos de Haina|Cambita Garabitos|Los Cacaos|Sabana Grande de Palenque|San Cristóbal|San Gregorio de Nigua|Villa Altagracia|Yaguate',
'San José de Ocoa':'Rancho Arriba|Sabana Larga|San José de Ocoa',
'San Juan':'Bohechío|El Cercado|Juan de Herrera|Las Matas de Farfán|San Juan de la Maguana|Vallejuelo',
'San Pedro de Macorís':'Consuelo|Guayacanes|Quisqueya|Ramón Santana|San José de los Llanos|San Pedro de Macorís',
'Sánchez Ramírez':'Cevicos|Cotuí|Fantino|La Mata',
'Santiago':'Baitoa|Bisonó|Jánico|Licey al Medio|Puñal|Sabana Iglesia|San José de las Matas|Santiago|Tamboril|Villa González',
'Santiago Rodríguez':'Monción|Sabaneta|Villa Los Almácigos',
'Santo Domingo':'Boca Chica|Los Alcarrizos|Pedro Brand|San Antonio de Guerra|Santo Domingo Este|Santo Domingo Norte|Santo Domingo Oeste',
'Valverde':'Esperanza|Laguna Salada|Mao'}
P={k:v.split('|') for k,v in P.items()}
assert len(P)==32 and sum(map(len,P.values()))==158,(len(P),sum(map(len,P.values())))
P['La Altagracia'].append('Punta Cana') # distrito municipal Verón Punta Cana, como lo busca el público
S={
'Santiago':'Altos de Virella|Arroyo Hondo|Bella Terra|Bella Vista|Canabacoa|Centro de la Ciudad|Cerro Alto|Cerros de Gurabo|Ciudad Satélite|Cienfuegos|El Dorado|El Embrujo|El Ensueño|El Ingenio|Embrujo III|Ensanche Bermúdez|Ensanche Espaillat|Ensanche Libertad|Ensanche Román|Gurabo|Hato del Yaque|Hoya del Caimito|Jardines del Este|Jardines Metropolitanos|La Barranquita|La Española|La Esmeralda|La Herradura|La Joya|La Moraleja|La Rinconada|La Trinitaria|Las Carmelitas|Las Colinas|Las Dianas|Llanos de Gurabo|Los Álamos|Los Cerros de Gurabo|Los Ciruelitos|Los Colegios|Los Jardines|Los Laureles|Los Pepines|Los Reyes|Los Salados|Nibaje|Pekín|Pontezuela|Pueblo Nuevo|Reparto del Este|Reparto Universitario|Rincón Largo|Thomén|Urbanización Real|Villa Magisterial|Villa María|Villa Olga',
'Puñal':'Canabacoa|Laguna Prieta|Matanzas','Bisonó':'Navarrete','Licey al Medio':'Las Palomas','Tamboril':'Canca la Piedra|Carlos Díaz|Guazumal',
'Santo Domingo':'Altos de Arroyo Hondo|Arroyo Hondo|Arroyo Hondo Viejo|Arroyo Manzano|Bella Vista|Cacique|Ciudad Colonial|Ciudad Nueva|Cristo Rey|Cuesta Hermosa|El Cacique|El Millón|El Vergel|Ensanche Julieta|Ensanche La Fe|Ensanche Luperón|Ensanche Naco|Ensanche Paraíso|Ensanche Quisqueya|Evaristo Morales|Gascue|General Antonio Duvergé|Honduras|Jardines del Norte|Jardines del Sur|Julieta Morales|La Castellana|La Esperilla|La Julia|Los Cacicazgos|Los Jardines|Los Peralejos|Los Prados|Los Restauradores|Los Ríos|Mata Hambre|Mirador Norte|Mirador Sur|Naco|Piantini|Renacimiento|San Carlos|San Gerónimo|San Juan Bosco|Serrallés|Urbanización Fernández|Urbanización Real|Viejo Arroyo Hondo|Villa Consuelo|Villa Juana|Villa Marina|Zona Universitaria',
'Santo Domingo Este':'Alma Rosa|Ciudad Juan Bosch|Ensanche Isabelita|Ensanche Ozama|Invivienda|Las Américas|Los Frailes|Los Mameyes|Los Mina|Los Trinitarios|Mendoza|Prado Oriental|San Isidro|San Luis|Villa Duarte|Villa Faro',
'Santo Domingo Norte':'Ciudad Modelo|Colinas del Arroyo|Jacobo Majluta|La Victoria|Los Guaricanos|Sabana Perdida|Villa Mella',
'Santo Domingo Oeste':'Bayona|Buenos Aires de Herrera|Herrera|Las Caobas|Manoguayabo',
'Boca Chica':'Andrés|La Caleta','Los Alcarrizos':'Palmarejo|Pantoja',
'Puerto Plata':'Bahía Maimón|Centro Histórico|Cofresí|Costámbar|Maimón|Playa Dorada|San Marcos|Torre Alta','Sosúa':'Cabarete|El Batey|Los Charamicos|Perla Marina|Sabaneta de Yásica','Villa Montellano':'Camú',
'Punta Cana':'Arena Gorda|Bávaro|Cabeza de Toro|Cabo Engaño|Cana Bay|Cap Cana|Cocotal|Cortecito|Downtown Punta Cana|El Cortecito|Los Corales|Macao|Punta Cana Village|Uvero Alto|Verón|Vista Cana|White Sands','Higüey':'La Otra Banda|Las Lagunas de Nisibón','San Rafael del Yuma':'Bayahibe|Boca de Yuma|Dominicus',
'La Romana':'Buena Vista Norte|Buena Vista Sur|Casa de Campo|Villa Verde','Guayacanes':'Juan Dolio|Metro Country Club|Playa Nueva Romana',
'Las Terrenas':'Cosón|El Limón|Las Ballenas|Playa Bonita|Punta Popy','Samaná':'El Francés|Las Galeras|Los Cacaos',
'Jarabacoa':'Buena Vista|Jamaca de Dios|Manabao|Palo Blanco|Pinar Dorado|Pinar Quemado','Constanza':'Colonia Japonesa|Tireo|Valle Nuevo','La Vega':'Río Verde|Villa Rosa',
'Moca':'José Contreras|Juan López|Las Lagunas','Gaspar Hernández':'Joba Arriba|Veragua','Cabrera':'Arroyo Salado|La Entrada|Orchid Bay','Río San Juan':'Playa Grande',
'San Cristóbal':'Hatillo|Madre Vieja Norte|Madre Vieja Sur','Baní':'Las Salinas|Los Corales del Sur|Palmar de Ocoa|Puerto Hermoso'}
C={c:p for p,v in P.items() for c in v}
for c in S: assert c in C,c
S={c:sorted(set(v.split('|'))) for c,v in S.items()}
for c in ('Santiago','Santo Domingo'): # duplicados de escritura
    for a in ('Los Cerros de Gurabo','Cacique','Embrujo III'):
        if a in S[c]: S[c].remove(a)
js=open('/home/claude/soydueno/fuente/lugares.plantilla.js').read().replace('{{P}}',json.dumps(P,ensure_ascii=False,separators=(',',':'))).replace('{{S}}',json.dumps(S,ensure_ascii=False,separators=(',',':')))
open('/home/claude/soydueno/public/lugares.js','w').write(js);print(len(js),sum(map(len,S.values())),'sectores')

import unicodedata,re
sl=lambda x:re.sub('[^a-z0-9]+','-',unicodedata.normalize('NFD',x).encode('ascii','ignore').decode().lower()).strip('-')
open('/home/claude/soydueno/src/provincias.js','w').write('// Generado por fuente/lugares.py\nexport default '+json.dumps({sl(p):p for p in P},ensure_ascii=False)+';\n')
