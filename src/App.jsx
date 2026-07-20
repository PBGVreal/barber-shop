import React, { useState, useMemo } from 'react';
import { db } from './firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

// Seznam zemí s prefixy a emotikonami vlajek pro telefonní dropdown
const COUNTRY_CODES = [
  { code: '+420', name: 'Česko', flag: '🇨🇿' },
  { code: '+421', name: 'Slovensko', flag: '🇸🇰' },
  { code: '+1', name: 'United States / Canada', flag: '🇺🇸' },
  { code: '+44', name: 'United Kingdom', flag: '🇬🇧' },
  { code: '+49', name: 'Germany', flag: '🇩🇪' },
  { code: '+33', name: 'France', flag: '🇫🇷' },
  { code: '+43', name: 'Austria', flag: '🇦🇹' },
  { code: '+48', name: 'Poland', flag: '🇵🇱' },
  { code: '+39', name: 'Italy', flag: '🇮🇹' },
  { code: '+34', name: 'Spain', flag: '🇪🇸' },
  { code: '+380', name: 'Ukraine', flag: '🇺🇦' },
  { code: '+7', name: 'Kazakhstan / Russia', flag: '🇰🇿' },
  { code: '+41', name: 'Switzerland', flag: '🇨🇭' },
  { code: '+31', name: 'Netherlands', flag: '🇳🇱' },
  { code: '+32', name: 'Belgium', flag: '🇧🇪' },
  { code: '+46', name: 'Sweden', flag: '🇸🇪' },
  { code: '+47', name: 'Norway', flag: '🇳🇴' },
  { code: '+358', name: 'Finland', flag: '🇫🇮' },
  { code: '+45', name: 'Denmark', flag: '🇩🇰' },
  { code: '+353', name: 'Ireland', flag: '🇮🇪' },
  { code: '+351', name: 'Portugal', flag: '🇵🇹' },
  { code: '+30', name: 'Greece', flag: '🇬🇷' },
  { code: '+90', name: 'Turkey', flag: '🇹🇷' },
  { code: '+971', name: 'UAE', flag: '🇦🇪' },
  { code: '+61', name: 'Australia', flag: '🇦🇺' },
  { code: '+81', name: 'Japan', flag: '🇯🇵' },
  { code: '+82', name: 'South Korea', flag: '🇰🇷' },
  { code: '+86', name: 'China', flag: '🇨🇳' },
  { code: '+91', name: 'India', flag: '🇮🇳' },
  { code: '+55', name: 'Brazil', flag: '🇧🇷' },
  { code: '+52', name: 'Mexico', flag: '🇲🇽' },
  { code: '+20', name: 'Egypt', flag: '🇪🇬' },
  { code: '+27', name: 'South Africa', flag: '🇿🇦' }
];

// Seznam služeb pro dropdown
const SEZNAM_SLUZEB = [
  'Classic Cut (550 Kč)',
  'Beard Trim (420 Kč)',
  'Combo Pack (890 Kč)',
  'Royal Treatment (1250 Kč)'
];

export default function App() {
  const [loading, setLoading] = useState(false);
  const [rezervaceOdeslana, setRezervaceOdeslana] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Stavy hlavních polí formuláře
  const [jmeno, setJmeno] = useState('');
  const [telefonCislo, setTelefonCislo] = useState('');
  const [sluzba, setSluzba] = useState('Classic Cut (550 Kč)');

  // Stavy pro vyhledávací dropdown TELEFONU
  const [selectedPrefix, setSelectedPrefix] = useState({ code: '+420', name: 'Česko', flag: '🇨🇿' });
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Stav pro animovaný dropdown SLUŽEB
  const [isServiceDropdownOpen, setIsServiceDropdownOpen] = useState(false);

  // Filtrování zemí podle vstupu v hledáčku
  const filteredCountries = useMemo(() => {
    return COUNTRY_CODES.filter(country =>
      country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      country.code.includes(searchQuery)
    );
  }, [searchQuery]);

  // Odeslání formuláře do Firebase Firestore
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const celeTelefonniCislo = `${selectedPrefix.code} ${telefonCislo.trim()}`;

    try {
      await addDoc(collection(db, 'rezervace'), {
        jmeno: jmeno,
        telefon: celeTelefonniCislo,
        sluzba: sluzba,
        datumVytvoreni: serverTimestamp()
      });

      setRezervaceOdeslana(true);
      setJmeno('');
      setTelefonCislo('');
      setSearchQuery('');
      
      setTimeout(() => setRezervaceOdeslana(false), 5000);
    } catch (error) {
      console.error("Chyba při odesílání rezervace: ", error);
      alert("Něco se nepovedlo, zkus to prosím znovu.");
    } finally {
      setLoading(false);
    }
  };

  // Pomocná funkce pro plynulý posun (Smooth Scroll) na sekce
  const scrollToSection = (e, id) => {
    e.preventDefault();
    setIsMenuOpen(false);
    setIsDropdownOpen(false);
    setIsServiceDropdownOpen(false);
    
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="bg-[#121212] text-gray-100 font-sans antialiased min-h-screen selection:bg-[#c5a880] selection:text-[#121212]">
      
      {/* NAVIGACE */}
      <nav className="fixed top-0 left-0 w-full z-50 bg-[#121212]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="font-montserrat text-xl font-bold tracking-widest text-white uppercase group">
            GENTLEMAN'S <span className="text-[#c5a880] group-hover:text-white transition-colors duration-300">CUT</span>
          </a>
          
          {/* NAVIGACE PRO DESKTOP */}
          <div className="hidden md:flex items-center space-x-8 text-sm uppercase tracking-wider font-medium">
            <a href="#sluzby" onClick={(e) => scrollToSection(e, 'sluzby')} className="relative py-2 hover:text-[#c5a880] transition-colors duration-300 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#c5a880] hover:after:w-full after:transition-all after:duration-300">Služby</a>
            <a href="#cenik" onClick={(e) => scrollToSection(e, 'cenik')} className="relative py-2 hover:text-[#c5a880] transition-colors duration-300 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#c5a880] hover:after:w-full after:transition-all after:duration-300">Ceník</a>
            <a href="#kontakt" onClick={(e) => scrollToSection(e, 'kontakt')} className="relative py-2 hover:text-[#c5a880] transition-colors duration-300 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#c5a880] hover:after:w-full after:transition-all after:duration-300">Kontakt</a>
            <a href="#rezervace" onClick={(e) => scrollToSection(e, 'rezervace')} className="bg-[#c5a880] text-[#121212] px-5 py-2.5 font-bold rounded shadow-lg shadow-[#c5a880]/10 hover:shadow-[#c5a880]/30 hover:bg-white transition-all duration-300 transform hover:-translate-y-0.5">Rezervovat</a>
          </div>

          {/* HAMBURGER TLAČÍTKO PRO MOBILY */}
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden text-white focus:outline-none p-2 z-50" aria-label="Menu">
            <div className="w-6 h-5 flex flex-col justify-between relative">
              <span className={`w-full h-0.5 bg-white rounded-full transition-all duration-300 origin-left ${isMenuOpen ? 'rotate-45 translate-x-1 -translate-y-0.5' : ''}`}></span>
              <span className={`w-full h-0.5 bg-white rounded-full transition-all duration-300 ${isMenuOpen ? 'opacity-0 scale-0' : ''}`}></span>
              <span className={`w-full h-0.5 bg-white rounded-full transition-all duration-300 origin-left ${isMenuOpen ? '-rotate-45 translate-x-1 translate-y-0.5' : ''}`}></span>
            </div>
          </button>
        </div>

        {/* MOBILNÍ ROZBALOVACÍ MENU */}
        <div className={`absolute top-20 left-0 w-full bg-[#161616] border-b border-white/5 md:hidden transition-all duration-300 overflow-hidden ${isMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="flex flex-col p-6 space-y-4 text-center uppercase tracking-wider font-semibold text-sm">
            <a href="#sluzby" onClick={(e) => scrollToSection(e, 'sluzby')} className="py-2 hover:text-[#c5a880] transition-colors">Služby</a>
            <a href="#cenik" onClick={(e) => scrollToSection(e, 'cenik')} className="py-2 hover:text-[#c5a880] transition-colors">Ceník</a>
            <a href="#kontakt" onClick={(e) => scrollToSection(e, 'kontakt')} className="py-2 hover:text-[#c5a880] transition-colors">Kontakt</a>
            <a href="#rezervace" onClick={(e) => scrollToSection(e, 'rezervace')} className="bg-[#c5a880] text-[#121212] py-3 rounded font-bold hover:bg-white transition-colors block">Rezervovat</a>
          </div>
        </div>
      </nav>

      {/* HERO SEKCE (PŘIDÁNA TŘÍDA font-montserrat) */}
      <section className="font-montserrat relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-neutral-950 via-[#121212] to-[#121212] -z-10"></div>
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#c5a880]/5 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>

        <div className="max-w-4xl mx-auto px-6 text-center animate-[fadeIn_1s_ease-out_forwards]">
          <span className="text-[#c5a880] text-sm uppercase tracking-widest font-semibold block mb-4">Prémiová péče pro muže</span>
          <h1 className="text-4xl md:text-7xl font-black tracking-tight text-white mb-6 uppercase leading-tight">
            Ostřejší střih,<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-[#c5a880] to-yellow-200">lepší styl</span>
          </h1>
          <p className="font-sans text-gray-400 text-lg md:text-xl max-w-xl mx-auto mb-10 font-light">
            Klasické holení břitvou, moderní střihy a prémiový servis. Zapomeň na stres a dopřej si chvíli pro sebe.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <a href="#rezervace" onClick={(e) => scrollToSection(e, 'rezervace')} className="w-full sm:w-auto text-center bg-[#c5a880] text-[#121212] px-8 py-4 font-bold rounded text-lg uppercase tracking-wider hover:bg-white transition-all duration-300 shadow-lg shadow-[#c5a880]/20 transform hover:-translate-y-1">Rezervovat termín</a>
            <a href="#cenik" onClick={(e) => scrollToSection(e, 'cenik')} className="w-full sm:w-auto text-center border border-white/10 text-white px-8 py-4 font-semibold rounded text-lg uppercase tracking-wider hover:bg-white/5 transition-all duration-300 transform hover:-translate-y-1">Zobrazit ceník</a>
          </div>
        </div>
      </section>

      {/* SLUŽBY */}
      <section id="sluzby" className="py-24 max-w-6xl mx-auto px-6 border-t border-white/5">
        <div className="text-center mb-16">
          <h2 className="font-montserrat text-3xl md:text-4xl font-bold uppercase tracking-tight text-white">Co pro tebe uděláme</h2>
          <div className="w-12 h-1 bg-[#c5a880] mx-auto mt-4 rounded-full"></div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-[#1a1a1a] p-8 rounded-lg border border-white/5 hover:border-[#c5a880]/30 transition-all duration-500 group transform hover:-translate-y-2 cursor-default">
            <div className="text-[#c5a880] text-3xl mb-4 inline-block group-hover:rotate-12 transition-transform duration-300">✂️</div>
            <h3 className="font-montserrat text-xl font-bold text-white mb-2 uppercase group-hover:text-[#c5a880] transition-colors duration-300">Classic Cut</h3>
            <p className="text-gray-400 font-light text-sm leading-relaxed">Konzultace, precizní střih nůžkami i strojkem, mytí vlasů, ošetření pokožky a finální styling.</p>
          </div>

          <div className="bg-[#1a1a1a] p-8 rounded-lg border border-white/5 hover:border-[#c5a880]/30 transition-all duration-500 group transform hover:-translate-y-2 cursor-default">
            <div className="text-[#c5a880] text-3xl mb-4 inline-block group-hover:-rotate-12 transition-transform duration-300">🪒</div>
            <h3 className="font-montserrat text-xl font-bold text-white mb-2 uppercase group-hover:text-[#c5a880] transition-colors duration-300">Beard Trim & Shave</h3>
            <p className="text-gray-400 font-light text-sm leading-relaxed">Úprava vousů, napaření horkým ručníkem (Hot Towel), zaholení kontur břitvou a zklidňující balzám.</p>
          </div>

          <div className="bg-[#1a1a1a] p-8 rounded-lg border border-white/5 hover:border-[#c5a880]/30 transition-all duration-500 group transform hover:-translate-y-2 cursor-default">
            <div className="text-[#c5a880] text-3xl mb-4 inline-block transition-transform duration-300">👑</div>
            <h3 className="font-montserrat text-xl font-bold text-white mb-2 uppercase group-hover:text-[#c5a880] transition-colors duration-300">The Royal Treatment</h3>
            <p className="text-gray-400 font-light text-sm leading-relaxed">Kombinace střihu vlasů, úpravy vousů, čištění pleti, masáže hlavy a prémiového drinku k tomu.</p>
          </div>
        </div>
      </section>

      {/* CENÍK */}
      <section id="cenik" className="py-24 bg-[#1a1a1a] border-t border-b border-white/5">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-montserrat text-3xl md:text-4xl font-bold uppercase tracking-tight text-white">Ceník služeb</h2>
            <div className="w-12 h-1 bg-[#c5a880] mx-auto mt-4 rounded-full"></div>
          </div>

          <div className="space-y-6">
            {[
              { name: "Vlasy: Classic Cut", desc: "Mytí, střih, styling, kolínská (45 min)", price: "550 Kč" },
              { name: "Vousy: Beard Trim", desc: "Zaholení břitvou, napářka, olej (30 min)", price: "420 Kč" },
              { name: "Komplet: Combo Pack", desc: "Střih vlasů + kompletní úprava vousů (75 min)", price: "890 Kč" },
              { name: "Premium: Royal Treatment", desc: "Combo pack + maska na obličej, masáž hlavy, drink (90 min)", price: "1 250 Kč" }
            ].map((item, index) => (
              <div key={index} className="flex justify-between items-end group border-b border-white/5 pb-3 cursor-default">
                <div className="transform group-hover:translate-x-1 transition-transform duration-300 pr-4">
                  <h4 className="font-montserrat text-lg font-semibold text-white group-hover:text-[#c5a880] transition-colors duration-300">{item.name}</h4>
                  <p className="text-sm text-gray-400 font-light mt-0.5">{item.desc}</p>
                </div>
                <span className="font-montserrat text-xl font-bold text-[#c5a880] transition-transform duration-300 origin-right whitespace-nowrap">{item.price}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KONTAKT & REZERVACE */}
      <section id="kontakt" className="py-24 max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-start">
        <div>
          <h2 className="font-montserrat text-3xl font-bold uppercase tracking-tight text-white mb-6">Kde nás najdeš</h2>
          <p className="text-gray-400 mb-8 font-light leading-relaxed">Najdeš nás v centru města. Pokud jedeš autem, parkování je možné přímo před salonem. Máme vždy vychlazený drink a dobrou kávu.</p>
          <div className="space-y-4 text-gray-300">
            <p className="flex items-center gap-3"><span>📍</span> <span className="text-white">Vodičkova 12, Praha 1</span></p>
            <p className="flex items-center gap-3"><span>📞</span> <span className="text-white">+420 777 123 456</span></p>
            <p className="flex items-center gap-3"><span>✉️</span> <span className="text-white">info@gentlemanscut.cz</span></p>
            <div className="pt-6 border-t border-white/5 mt-6">
              <h4 className="font-montserrat font-bold text-white uppercase mb-3 tracking-wider text-sm">Otevírací doba</h4>
              <p className="text-sm text-gray-400 flex justify-between max-w-xs"><span>Po - Pá:</span> <span className="text-white font-medium">9:00 - 20:00</span></p>
              <p className="text-sm text-gray-400 flex justify-between max-w-xs mt-1"><span>So:</span> <span className="text-white font-medium">10:00 - 17:00</span></p>
              <p className="text-sm text-gray-400 flex justify-between max-w-xs mt-1"><span>Ne:</span> <span className="text-[#c5a880]">Zavřeno</span></p>
            </div>
          </div>
        </div>

        {/* REZERVAČNÍ FORMULÁŘ */}
        <div id="rezervace" className="bg-[#1a1a1a] p-6 sm:p-8 rounded-lg border border-white/5 relative shadow-2xl z-20">
          <h3 className="font-montserrat text-xl font-bold text-white uppercase mb-6 tracking-wide">Rychlá online rezervace</h3>
          
          {rezervaceOdeslana ? (
            <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-6 rounded text-center my-12 animate-[scaleIn_0.4s_ease-out_forwards]">
              <span className="text-4xl block mb-2">✓</span>
              <p className="font-semibold text-lg">Rezervace úspěšně odeslána!</p>
              <p className="text-sm opacity-80 mt-1">Tvůj termín se právě zapsal do Firebase databáze.</p>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handleFormSubmit}>
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1 font-medium">Jméno a Příjmení</label>
                <input 
                  type="text" 
                  required 
                  value={jmeno}
                  onChange={(e) => setJmeno(e.target.value)}
                  className="w-full bg-[#121212] border border-white/10 rounded p-3 text-white focus:outline-none focus:border-[#c5a880] focus:ring-1 focus:ring-[#c5a880] transition-all duration-300" 
                />
              </div>
              
              {/* TELEFONNÍ INTERAKTIVNÍ DROPDOWN */}
              <div className="relative z-40">
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1 font-medium">Telefonní číslo</label>
                <div className="flex gap-2 relative">
                  
                  <button
                    type="button"
                    onClick={() => {
                      setIsDropdownOpen(!isDropdownOpen);
                      setIsServiceDropdownOpen(false);
                    }}
                    className="flex items-center gap-2 bg-[#121212] border border-white/10 rounded p-3 text-white focus:outline-none focus:border-[#c5a880] transition-colors min-w-[100px] justify-center cursor-pointer"
                  >
                    <span>{selectedPrefix.flag}</span>
                    <span className="text-sm font-semibold">{selectedPrefix.code}</span>
                  </button>

                  <input 
                    type="tel" 
                    required 
                    placeholder="777 123 456"
                    value={telefonCislo}
                    onChange={(e) => setTelefonCislo(e.target.value)}
                    className="w-full bg-[#121212] border border-white/10 rounded p-3 text-white focus:outline-none focus:border-[#c5a880] focus:ring-1 focus:ring-[#c5a880] transition-all duration-300" 
                  />

                  {/* VYHLEDÁVACÍ OKNO PREFIXŮ */}
                  {isDropdownOpen && (
                    <div className="absolute top-full left-0 mt-1 w-full sm:w-72 bg-[#161616] border border-white/10 rounded shadow-2xl z-50 overflow-hidden animate-[scaleIn_0.2s_ease-out_forwards]">
                      <div className="p-2 border-b border-white/5 bg-[#121212]">
                        <input
                          type="text"
                          placeholder="Hledat stát nebo kód..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-[#1a1a1a] border border-white/10 rounded p-2 text-xs text-white focus:outline-none focus:border-[#c5a880]"
                          autoFocus
                        />
                      </div>
                      
                      <div className="max-h-48 overflow-y-auto text-sm text-left">
                        {filteredCountries.length > 0 ? (
                          filteredCountries.map((country, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setSelectedPrefix(country);
                                setIsDropdownOpen(false);
                              }}
                              className="w-full p-2.5 flex items-center justify-between hover:bg-[#c5a880]/10 text-gray-300 hover:text-white transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
                                <span>{country.flag}</span>
                                <span className="truncate max-w-[140px]">{country.name}</span>
                              </div>
                              <span className="text-xs font-mono font-bold text-[#c5a880]">{country.code}</span>
                            </button>
                          ))
                        ) : (
                          <div className="p-3 text-xs text-gray-500 text-center">Nenalezen žádný stát</div>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              </div>

              {/* CUSTOM DROPDOWN PRO VÝBĚR SLUŽEB */}
              <div className="relative z-30">
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1 font-medium">Vyber službu</label>
                
                <button
                  type="button"
                  onClick={() => {
                    setIsServiceDropdownOpen(!isServiceDropdownOpen);
                    setIsDropdownOpen(false);
                  }}
                  className="w-full bg-[#121212] border border-white/10 rounded p-3 text-left text-white focus:outline-none focus:border-[#c5a880] focus:ring-1 focus:ring-[#c5a880] transition-all duration-300 flex items-center justify-between cursor-pointer"
                >
                  <span>{sluzba}</span>
                  <svg 
                    className={`h-4 w-4 text-[#c5a880] transition-transform duration-300 ${isServiceDropdownOpen ? 'rotate-180' : ''}`} 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isServiceDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-full bg-[#161616] border border-white/10 rounded shadow-2xl z-50 overflow-hidden animate-[scaleIn_0.2s_ease-out_forwards]">
                    <div className="flex flex-col text-sm text-left max-h-40 overflow-y-auto">
                      {SEZNAM_SLUZEB.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSluzba(item);
                            setIsServiceDropdownOpen(false);
                          }}
                          className={`w-full p-3.5 text-left transition-all duration-200 cursor-pointer border-b border-white/5 last:border-b-0
                            ${sluzba === item 
                              ? 'bg-[#c5a880]/20 text-[#c5a880] font-semibold pl-5' 
                              : 'text-gray-300 hover:bg-[#c5a880]/10 hover:text-white hover:pl-5'
                            }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="font-montserrat w-full bg-[#c5a880] text-[#121212] font-bold py-4 rounded uppercase tracking-wider hover:bg-white disabled:opacity-50 transition-all duration-300 mt-6 transform active:scale-[0.98] cursor-pointer"
              >
                {loading ? 'Ukládám do systému...' : 'Potvrdit rezervaci'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 text-center text-xs text-gray-600 border-t border-white/5">
        <p>&copy; 2026 GENTLEMAN'S CUT. Všechna práva vyhrazena.</p>
      </footer>

    </div>
  );
}