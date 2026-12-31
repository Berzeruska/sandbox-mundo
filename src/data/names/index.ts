/**
 * Nomes por tradição cultural (M5, `docs/07-cronica-nomes.md`): cidades antigas reais e nomes de pessoas de cada tradição, e as
 * sílabas típicas para gerar nomes novos quando a lista acaba. Editável: acrescente nomes nas listas ou uma tradição nova no fim.
 * As listas são de nomes históricos (domínio público); nada de jogo, filme ou livro.
 */
export interface Tradition {
  id: string;
  /** Nome da tradição, para a Crônica e o cartão do país. */
  label: string;
  cities: readonly string[];
  people: readonly string[];
  /** Sílabas de começo, meio e fim (o gerador junta 1 de começo, 0–1 de meio e 1 de fim). */
  start: readonly string[];
  middle: readonly string[];
  end: readonly string[];
}

export const TRADITIONS: readonly Tradition[] = [
  {
    id: 'romana', label: 'romana',
    cities: ['Roma', 'Ostia', 'Capua', 'Tarento', 'Verona', 'Ravena', 'Brundísio', 'Arimino', 'Placência', 'Cremona', 'Mediolano', 'Aquileia', 'Florentia', 'Pompeia', 'Neápolis', 'Túsculo', 'Alba Longa', 'Preneste', 'Veios', 'Tibur'],
    people: ['Marco', 'Lúcio', 'Caio', 'Públio', 'Quinto', 'Tito', 'Cneu', 'Sexto', 'Aulo', 'Décimo', 'Júlia', 'Cornélia', 'Lívia', 'Cláudia', 'Túlia', 'Otávia', 'Valéria', 'Fábia'],
    start: ['Ca', 'Ro', 'Ve', 'Au', 'Lu', 'Ma', 'Tu', 'Fa', 'Va', 'Pla'], middle: ['ri', 'ce', 'li', 'mi', 'to', 'na'], end: ['ia', 'um', 'a', 'ona', 'ento', 'ina'],
  },
  {
    id: 'grega', label: 'grega',
    cities: ['Atenas', 'Esparta', 'Corinto', 'Tebas', 'Argos', 'Delfos', 'Mileto', 'Éfeso', 'Siracusa', 'Megara', 'Olímpia', 'Micenas', 'Rodes', 'Samos', 'Pérgamo', 'Calcis', 'Erétria', 'Mitilene', 'Esmirna', 'Abdera'],
    people: ['Tales', 'Péricles', 'Sólon', 'Clístenes', 'Temístocles', 'Aristides', 'Leônidas', 'Xenofonte', 'Hipócrates', 'Demócrito', 'Aspásia', 'Safo', 'Hipárquia', 'Agarista', 'Diotima', 'Teano'],
    start: ['Ar', 'Me', 'Co', 'The', 'Ka', 'Ly', 'Phi', 'Eu', 'Kle', 'Ni'], middle: ['li', 'ro', 'no', 'ta', 'si', 'pe'], end: ['os', 'is', 'ai', 'ene', 'eia', 'on'],
  },
  {
    id: 'mesopotamica', label: 'mesopotâmica',
    cities: ['Ur', 'Uruk', 'Lagash', 'Nippur', 'Eridu', 'Kish', 'Babilônia', 'Nínive', 'Assur', 'Mari', 'Larsa', 'Isin', 'Umma', 'Sippar', 'Nimrud', 'Akkad', 'Ebla', 'Kutha', 'Shuruppak', 'Borsippa'],
    people: ['Sargão', 'Gudea', 'Hamurábi', 'Ur-Nammu', 'Shulgi', 'Naram-Sin', 'Rimush', 'Enheduana', 'Kubaba', 'Puabi', 'Ninshatapada', 'Ishme-Dagan', 'Zimri-Lim', 'Shamshi-Adad'],
    start: ['Ur', 'Ni', 'La', 'Ki', 'Shu', 'Ba', 'Ash', 'Zi', 'En', 'Ma'], middle: ['ga', 'ru', 'pi', 'ka', 'ri'], end: ['ur', 'ash', 'ak', 'ippa', 'u', 'um'],
  },
  {
    id: 'egipcia', label: 'egípcia',
    cities: ['Mênfis', 'Tebas', 'Abidos', 'Heliópolis', 'Hermópolis', 'Bubástis', 'Tânis', 'Sais', 'Elefantina', 'Edfu', 'Dendera', 'Coptos', 'Amarna', 'Avaris', 'Hieracômpolis', 'Buto', 'Nekheb', 'Esna'],
    people: ['Narmer', 'Djoser', 'Quéops', 'Snefru', 'Amósis', 'Tutmés', 'Ramsés', 'Seti', 'Merneptah', 'Hatshepsut', 'Nefertiti', 'Tiye', 'Ahhotep', 'Merit', 'Nebet', 'Khentkaus'],
    start: ['Ne', 'Ka', 'Ra', 'Mer', 'Ah', 'Se', 'Kh', 'Ta', 'Ptah', 'Am'], middle: ['ne', 'mo', 'te', 'hu', 'ka'], end: ['et', 'is', 'os', 'ep', 'ut', 'ra'],
  },
  {
    id: 'fenicia', label: 'fenícia',
    cities: ['Tiro', 'Sídon', 'Biblos', 'Arwad', 'Ugarit', 'Cartago', 'Útica', 'Gades', 'Leptis', 'Motya', 'Kition', 'Sarepta', 'Beritus', 'Hadrumeto', 'Tharros', 'Nora'],
    people: ['Hirão', 'Abibaal', 'Itobaal', 'Hanão', 'Amílcar', 'Asdrúbal', 'Magão', 'Bomílcar', 'Elissa', 'Sofonisba', 'Tanit', 'Batbaal', 'Arishat', 'Ahirom'],
    start: ['Ti', 'Bi', 'Sa', 'Ga', 'Ha', 'Ma', 'Ka', 'Ba', 'Ab'], middle: ['ri', 'bo', 'ru', 'ta'], end: ['os', 'on', 'ade', 'ago', 'it', 'al'],
  },
  {
    id: 'persa', label: 'persa',
    cities: ['Pasárgada', 'Persépolis', 'Susa', 'Ecbátana', 'Bactra', 'Merv', 'Ctesifonte', 'Rhagae', 'Gabae', 'Sardes', 'Istakhr', 'Hecatômpilo', 'Nisa', 'Maracanda', 'Arbela', 'Drangiana'],
    people: ['Ciro', 'Dario', 'Xerxes', 'Cambises', 'Artaxerxes', 'Arsaces', 'Mitrídates', 'Ardashir', 'Shapur', 'Atossa', 'Parisátis', 'Roxana', 'Estatira', 'Amestris', 'Artemísia'],
    start: ['Pa', 'Ar', 'Da', 'Me', 'Ba', 'Su', 'Ra', 'Mi', 'Xe'], middle: ['sa', 'ta', 'ra', 'ba'], end: ['ada', 'is', 'es', 'ana', 'on', 'ar'],
  },
  {
    id: 'celtica', label: 'céltica',
    cities: ['Alésia', 'Bibracte', 'Gergóvia', 'Lutécia', 'Avárico', 'Camuloduno', 'Verulâmio', 'Eburacum', 'Manching', 'Numância', 'Lugduno', 'Durocortoro', 'Vindobona', 'Tara', 'Emain Macha', 'Dun Aonghasa'],
    people: ['Vercingetórix', 'Ambiórix', 'Brenno', 'Cassivelauno', 'Caratáco', 'Diviciaco', 'Dumnórix', 'Orgetórix', 'Boudica', 'Cartimandua', 'Onomaris', 'Epona', 'Medb', 'Brigid'],
    start: ['Ver', 'Du', 'Ca', 'Bri', 'Ma', 'Lu', 'Ebu', 'Ta', 'Ga'], middle: ['no', 'ro', 'ma', 'ci'], end: ['ix', 'ia', 'um', 'on', 'acte', 'a'],
  },
  {
    id: 'nordica', label: 'nórdica',
    cities: ['Uppsala', 'Birka', 'Hedeby', 'Kaupang', 'Ribe', 'Roskilde', 'Trondheim', 'Sigtuna', 'Jelling', 'Lund', 'Borg', 'Gamla', 'Visby', 'Aros', 'Skiringssal', 'Lejre'],
    people: ['Ragnar', 'Bjorn', 'Harald', 'Olaf', 'Erik', 'Sigurd', 'Ivar', 'Halfdan', 'Knut', 'Gunnar', 'Astrid', 'Sigrid', 'Thyra', 'Gunnhild', 'Ingrid', 'Freydis'],
    start: ['Sig', 'Ha', 'Bjo', 'Ra', 'Ol', 'Gun', 'As', 'Hed', 'Thor'], middle: ['na', 'ri', 'ga', 'ke'], end: ['by', 'heim', 'vik', 'sala', 'ar', 'rid'],
  },
  {
    id: 'chinesa', label: 'chinesa antiga',
    cities: ["Anyang", 'Haojing', 'Luoyi', 'Linzi', 'Handan', 'Xianyang', "Chang'an", 'Ying', 'Daliang', 'Jicheng', 'Wu', 'Kuaiji', 'Pingyang', 'Yong', 'Xinzheng', 'Qufu'],
    people: ['Wen', 'Wu', 'Cheng', 'Kang', 'Zhao', 'Mu', 'Xuan', 'Huan', 'Zhuang', 'Ling', 'Fu Hao', 'Bao Si', 'Xi Shi', 'Mengjiang', 'Ban Zhao', 'Wang Zhaojun'],
    start: ['Lin', 'Han', 'Xi', 'Luo', 'Ying', 'Qu', 'Ping', 'Da', 'Zhao'], middle: ['an', 'yang', 'ji'], end: ['yang', 'zi', 'dan', 'fu', 'jing', 'ling'],
  },
  {
    id: 'mesoamericana', label: 'mesoamericana',
    cities: ['Teotihuacan', 'Tikal', 'Palenque', 'Copán', 'Calakmul', 'Monte Albán', 'Tula', 'Cholula', 'Uxmal', 'Chichén Itzá', 'La Venta', 'San Lorenzo', 'Caracol', 'Yaxchilán', 'Mitla', 'Cobá'],
    people: ['Pakal', 'Itzamnaaj', 'Kʼinich', 'Yax', 'Cuauhtli', 'Tlaloc', 'Ahuitzotl', 'Itzcoatl', 'Tizoc', 'Acamapichtli', 'Ix Chel', 'Sak Kuk', 'Xochitl', 'Citlali', 'Tecuichpo', 'Yohualli'],
    start: ['Te', 'Ti', 'Pa', 'Co', 'Ux', 'Yax', 'Tla', 'Cha', 'Mi'], middle: ['ca', 'lo', 'xa', 'ka'], end: ['an', 'al', 'tl', 'que', 'pan', 'ac'],
  },
];
