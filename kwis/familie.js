// Familie-quiz (oudejaarsavond): deel 7. Mix van de leukste vragen uit vragen.js en nieuwe emoji-puzzels (e = de emoji's, kop = soort).
// Ronde 1: goed +1. Ronde 2: +2 of -2. Ronde 3: +3 of -3. Niets invullen = 0. Pagina: familie.html.
const FAM_DICHT=true; // dicht: geen nieuw spel en niet meer meedoen; de eindstand van een gespeeld spel blijft te zien
const nieuwE=(id,kop,e,v,o,u)=>({id,d:7,c:'beeld',kop,e,v,o,u});
const STAD='Welke stad zie je hier?',NWS='Welk nieuws uit 2026 is dit?',GEZ='Welk gezegde zie je hier?',LIED='Welk liedje zie je hier?';
const FAM_NIEUW=[
// ronde 1
[nieuwE('f1','Emoji-stad','🪖 👄',STAD,['Helmond','Roermond','Egmond','Dortmund'],'Helm, mond. Het kan zo simpel zijn.'),
nieuwE('f2','Emoji-nieuws','🍫 🚚 👻',NWS,['12 ton KitKats spoorloos','Spookrijder met chocomel','Tekort aan paaseieren','Halloween in de Efteling'],'De vrachtwagen verdween in maart tussen Italië en Polen. Ruim 413.000 repen.'),
nieuwE('f3','Emoji-gezegde','👃 🧈',GEZ,['Met je neus in de boter vallen','Boter bij de vis','Je neus voorbijpraten','Boter op je hoofd hebben'],'Precies op tijd voor iets lekkers.'),
nieuwE('f5','Emoji-liedje','🐇 🎄 🍽️',LIED,['Flappie','Kerst voor iedereen','Konijn in de pan','Stille nacht'],'Arm konijn. Dit jaar stond het op plek 56 in de Top 2000.'),
nieuwE('f6','Emoji-nieuws','🐒 🧸 🛒',NWS,['Aapje Punch en zijn IKEA-knuffel','Aap besteelt een speelgoedwinkel','Artis verkoopt knuffelapen','Aap doet boodschappen in Tokio'],'Een verstoten Japans aapje sleepte zijn knuffel overal mee. Daarna was die uitverkocht.'),
nieuwE('f7','Emoji-gezegde','🦟 ➡️ 🐘',GEZ,['Van een mug een olifant maken','Een olifant in een porseleinkast','Wie niet sterk is, moet slim zijn','Zo dood als een pier'],'Oftewel: je druk maken om niks. Doet niemand in deze familie.')],
// ronde 2
[nieuwE('f9','Emoji-nieuws','💨 🌡️ 💰',NWS,['Gokkers en een föhn bij de weermeter','De duurste storm ooit','Subsidie op windmolens','Thermostaat verplicht op 19 graden'],'In Parijs won iemand geld met de temperatuur. Het weerstation is vermoedelijk opgewarmd met een föhn.'),
nieuwE('f10','Emoji-liedje','🩸 💦 😭',LIED,['Bloed, zweet en tranen','Huilen is voor jou te laat','Waterdrager','Een beetje verliefd'],'André Hazes. Meezingen kost geen punten.'),
nieuwE('f11','Emoji-stad','🧘 🦠',STAD,['Boedapest','Bangkok','Boekarest','Praag'],'Boeddha, pest. Sorry, Hongarije.'),
nieuwE('f12','Emoji-nieuws','🐕 ⛷️ 🏁',NWS,['Hond rent mee over de olympische finish','Hond wint sledewedstrijd in Lapland','Skiër gebeten in Oostenrijk','Politiehond vindt skiër terug'],'Wolfhond Nazgul was thuis ontsnapt en haalde de finishfoto.'),
nieuwE('f13','Emoji-gezegde','🐈 🌳 👀',GEZ,['De kat uit de boom kijken','Als de kat van huis is, dansen de muizen','Een kat in de zak kopen','Door de bomen het bos niet zien'],'Handig in ronde 2: eerst kijken, dan pas gokken.'),
nieuwE('f14','Emoji-stad','🦁 🌍',STAD,['Leeuwarden','Leuven','Leiden','Lyon'],'Leeuw, aarde. En de n is gratis.')],
// ronde 3
[nieuwE('f16','Emoji-nieuws','👑 👩 🪖',NWS,['Máxima wordt reservist','De gouden helm is terug','Amalia haalt haar rijbewijs','Helmplicht voor Koningsdag'],'In november beëdigd in Breda, meteen als luitenant-kolonel.'),
nieuwE('f17','Emoji-liedje','🎤 🥊 😭 🙏',LIED,['Zing, vecht, huil, bid','Het is een nacht','Mag ik dan bij jou','Zij gelooft in mij'],'Zing, vecht, huil, bid, lach, werk en bewonder. Van Ramses Shaffy.'),
nieuwE('f19','Emoji-nieuws','👨‍🏫 🩲 🌱',NWS,['Hoogleraar begraaft onderbroeken','Leraar in ondergoed voor de klas','Ondergoed van brandnetels','School verbiedt strings'],'Hoe minder onderbroek er overblijft, hoe gezonder de bodem. Goed voor een Ig Nobelprijs.'),
nieuwE('f20','Emoji-gezegde','🐕 🦴 🐕',GEZ,['Als twee honden vechten om een been','Geen slapende honden wakker maken','Blaffende honden bijten niet','Bekend als de bonte hond'],'… loopt de derde ermee heen. Let op wie er nu derde staat.'),
nieuwE('f21','Emoji-stad','🐹 ⚫ ⚪',STAD,['Amsterdam','Hamburg','Rotterdam','Schiedam'],'Hamster, dam. Zeg het snel en de h valt vanzelf weg.')],
];
// alles = elk antwoord is goed
const FAM_SLOT={id:'f22',d:7,c:'beeld',kop:'Tot slot',alles:1,v:'Wat is de quizmaster vandaag vergeten mee te nemen?',o:['Panlasagne','Anja','Zijn kersttrui','Vuurwerk'],u:'Allemaal vergeten, dus alles is goed. Gelukkig nieuwjaar!'};
const FAM_OUD=[['1A','1C','1P','1K','1r','2E'],['2A','1N','2C','4E','3D','5D'],['4B','1G','4C','5C','1L','5G']];
const FAM_RONDES=FAM_OUD.map((L,r)=>L.flatMap((id,i)=>[VRAGEN.find(v=>v.id===id),FAM_NIEUW[r][i]]).filter(Boolean));
FAM_RONDES[1].splice(4,0,VRAGEN.find(v=>v.id==='1x')); // nummer 1-hits op volgorde, extra vraag in ronde 2
FAM_RONDES[2].push(FAM_SLOT);
const FAMILIE=FAM_RONDES.flat();
