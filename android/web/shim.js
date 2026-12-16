/* Pompon TV — pont Android : voix du système (Google, français) et touche Retour. */
(function(){
  var V = window.PomponVoix; if (!V) return;
  var n = 0, waiting = {};
  window.__pomponVoixFin = function(id){ var u = waiting[id]; delete waiting[id]; if (u && u.onend) try { u.onend({}); } catch(e){} };
  function Utt(t){ this.text = t || ''; this.lang = 'fr-FR'; this.voice = null; this.rate = 1; this.pitch = 1; this.onend = null; this.onerror = null; }
  var voice = { name: 'Google français', lang: 'fr-FR', localService: true, 'default': true };
  var synth = {
    speaking: false, pending: false, paused: false, onvoiceschanged: null,
    getVoices: function(){ return [voice]; },
    speak: function(u){ var id = ++n; waiting = {}; waiting[id] = u; V.dire(String(u.text || ''), id); },
    cancel: function(){ waiting = {}; V.stop(); },
    pause: function(){}, resume: function(){}
  };
  try { Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true, writable: true }); } catch(e) { window.speechSynthesis = synth; }
  try { Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Utt, configurable: true, writable: true }); } catch(e) { window.SpeechSynthesisUtterance = Utt; }
  window.__pomponRetour = function(){
    if (document.querySelector('#screen [data-act=wake]')) return false; /* accueil : on quitte l'app */
    var ev = document.createEvent('Event'); ev.initEvent('keydown', true, true);
    ev.keyCode = 27; ev.which = 27; ev.key = 'Escape';
    document.dispatchEvent(ev); return true;
  };
})();
