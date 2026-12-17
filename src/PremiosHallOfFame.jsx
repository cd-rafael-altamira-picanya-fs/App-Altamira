import React from 'react';

// Portada de identidad del club. No concede medallas, no lee Firebase,
// no cambia los permisos y no altera los componentes de diploma.
const accesos = [
 ['🔥','Operación Gloria','premios-colectivos'],
 ['🏅','Reconocimientos','premios-reconocimientos'],
 ['📜','Fichas y diplomas','premios-fichas'],
 ['🏆','Palmarés del club','premios-palmares'],
 ['👑','Salón de la Fama','premios-salon'],
 ['⭐','Distinciones','premios-distinciones'],
 ['🎯','Cómo conseguir medallas','premios-guia']
];
const valores = [
 ['🦁','Coraje','Seguimos luchando hasta el final.'],
 ['🔥','Ambición','Entrenamos para mejorar y competimos para ganar.'],
 ['🤝','Unión','Nadie juega solo. Apoyamos a todos los compañeros.'],
 ['🛡️','Respeto','Jugamos con deportividad y cuidamos a nuestro equipo.'],
 ['💙','Lealtad','Somos Altamira en la victoria y en la derrota.']
];
const manifiesto = [
 'Defender nuestro escudo con orgullo.',
 'Respetar a compañeros, adversarios y árbitros.',
 'Dar lo mejor de nosotros, cuidando nuestra salud.',
 'Celebrar las victorias con humildad.',
 'Aprender de las derrotas y volver con ilusión.',
 'No dejar solo a ningún compañero.'
];
export default function PremiosHallOfFame({temporada='2026/27'}){
 const irA=id=>{const el=document.getElementById(id);if(el){el.scrollIntoView({block:'start',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});el.focus({preventScroll:true});}};
 return <section className="altamira-hall-portada" aria-label="Altamira Hall of Fame">
   <style>{`
   .altamira-hall-portada{background:radial-gradient(ellipse at 50% 12%,#294e79 0%,#102b55 42%,#081b32 100%);border:1px solid #caaa35;border-radius:20px;padding:18px 12px;color:#fff;text-align:center;overflow:hidden}
   html body #root .altamira-hall-portada :is(h2,h3,strong,.hall-gold){color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important}
   html body #root .altamira-hall-portada :is(p,small,summary,.hall-white){color:#fff!important;-webkit-text-fill-color:#fff!important}
   .altamira-hall-portada .hall-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:16px 0}
   html body #root .altamira-hall-portada .hall-nav button{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:7px;min-height:84px;border:1px solid #caaa35;border-radius:12px;padding:10px 6px;background:#193c65;color:#f4d36a;cursor:pointer;white-space:normal;overflow-wrap:anywhere;line-height:1.25;font:inherit;font-weight:800}
   .altamira-hall-portada .hall-nav button:focus-visible,.altamira-hall-portada summary:focus-visible{outline:3px solid #fff;outline-offset:3px}
   .altamira-hall-portada details{background:#102b4e;border:1px solid #987b38;border-radius:12px;margin:10px 0;text-align:left;padding:12px}
   .altamira-hall-portada summary{cursor:pointer;min-height:32px;line-height:1.4;font-weight:800;padding:6px 0}
   .altamira-hall-portada .hall-value{display:grid;grid-template-columns:40px minmax(0,1fr);gap:10px;align-items:center;padding:10px 0;border-top:1px solid #466080}
   .altamira-hall-portada .hall-cup{display:block;width:min(100%,260px);height:auto;margin:8px auto}
   .altamira-hall-portada .hall-teams{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
   .altamira-hall-portada .hall-teams span{border:1px solid #8199b7;border-radius:9px;padding:8px 4px;color:#c5dfff!important;-webkit-text-fill-color:#c5dfff!important;font-size:12px;font-weight:800}
   .altamira-hall-portada .hall-teams span:last-child{color:#ffd0e3!important;-webkit-text-fill-color:#ffd0e3!important}
   .medallas-club-section [data-hall-destino]{scroll-margin-top:100px}
   @media(min-width:650px){.altamira-hall-portada .hall-nav{grid-template-columns:repeat(3,minmax(0,1fr))}.altamira-hall-portada .hall-teams{grid-template-columns:repeat(4,minmax(0,1fr))}}
   `}</style>
   <small className="hall-white">TEMPORADA {temporada}</small>
   <h2 className="hall-gold" style={{fontSize:'clamp(20px,5vw,29px)',margin:'8px 0'}}>ALTAMIRA · HALL OF FAME</h2>
   <svg className="hall-cup" viewBox="0 0 240 162" role="img" aria-label="Copa dorada del Hall of Fame">
    <defs><linearGradient id="hallAltamiraOro" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff0b0"/><stop offset=".45" stopColor="#edc35c"/><stop offset="1" stopColor="#966016"/></linearGradient></defs>
    <g fill="none" stroke="#caaa35" strokeWidth="3" strokeLinecap="round"><path d="M66 31Q26 81 70 132M174 31Q214 81 170 132"/>{Array.from({length:8},(_,i)=><React.Fragment key={i}><path d={`M${51+(i-4)**2*.7} ${40+i*12}l-12 -6`}/><path d={`M${189-(i-4)**2*.7} ${40+i*12}l12 -6`}/></React.Fragment>)}</g>
    <path d="M88 34H68Q65 82 99 84M152 34H172Q175 82 141 84" stroke="url(#hallAltamiraOro)" strokeWidth="8" fill="none"/>
    <path d="M86 22H154L149 65Q145 91 127 99V124H145V136H95V124H113V99Q95 91 91 65Z" fill="url(#hallAltamiraOro)"/>
    <path d="M120 37L126 49L140 51L130 61L132 75L120 68L108 75L110 61L100 51L114 49Z" fill="#fff3ba"/>
    <rect x="85" y="136" width="70" height="10" rx="3" fill="#e1ba5b"/>
    <g fill="#f4d36a" fontSize="18"><text x="20" y="22">✦</text><text x="202" y="22">✦</text><text x="24" y="139">✧</text><text x="202" y="139">✧</text></g>
   </svg>
   <h3 style={{fontSize:19,margin:'4px 0'}}>EL CAMINO HACIA LA GLORIA</h3>
   <p style={{fontSize:14,lineHeight:1.6,margin:'8px 0'}}>Cada entrenamiento cuenta. Cada partido importa. Cada esfuerzo deja huella.</p>
   <nav className="hall-nav" aria-label="Accesos a premios">{accesos.map(([icono,nombre,id])=><button type="button" key={id} onClick={()=>irA(id)}><span aria-hidden="true" style={{fontSize:28}}>{icono}</span><span className="hall-gold">{nombre}</span></button>)}</nav>
   <h3 style={{fontSize:18,margin:'12px 0 4px'}}>CUATRO EQUIPOS · UN ESCUDO · UNA FAMILIA</h3>
   <div className="hall-teams"><span>Benjamín ♂</span><span>Alevín ♂</span><span>Juvenil ♂</span><span>Valenta ♀</span></div>
   <details><summary>🛡️ ADN Altamira · nuestros cinco valores</summary>{valores.map(([icono,nombre,texto])=><div className="hall-value" key={nombre}><span aria-hidden="true" style={{fontSize:26,textAlign:'center'}}>{icono}</span><div><strong>{nombre}</strong><p style={{fontSize:13,margin:'4px 0'}}>{texto}</p></div></div>)}</details>
   <details><summary>💙 Juramento Altamira · manifiesto voluntario</summary><p style={{fontSize:13}}>Una invitación a vivir el deporte con orgullo, sin obligación de aceptar ni registrar nada.</p>{manifiesto.map(texto=><p key={texto} style={{fontSize:13,lineHeight:1.5}}>✦ {texto}</p>)}<strong>Por mi equipo. Por mi escudo. Por mi familia Altamira.</strong></details>
   <p style={{fontSize:12,lineHeight:1.6}}>La victoria es nuestro objetivo. El esfuerzo es nuestro camino. La unión es nuestra fuerza.</p>
   <strong style={{fontSize:19}}>¡JUNTOS HACEMOS HISTORIA!</strong>
 </section>;
}
