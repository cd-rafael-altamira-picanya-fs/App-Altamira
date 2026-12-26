export const CONMEMORACIONES=Object.freeze([
 {id:'conmemorativa-aniversario',nombre:'Aniversario del club',icono:'🎂'},
 {id:'conmemorativa-temporada',nombre:'Recuerdo de temporada',icono:'🏅'},
 {id:'conmemorativa-torneo',nombre:'Recuerdo de torneo',icono:'🏆'},
 {id:'conmemorativa-jornada-especial',nombre:'Jornada especial',icono:'⭐'}
].map(p=>Object.freeze({...p,modalidad:'directiva',familia:'Conmemorativa'})));
