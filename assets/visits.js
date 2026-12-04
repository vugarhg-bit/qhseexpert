/* QHSE Expert — live visit counter (owner's Google Sheet "Visits"). One visit per browser session; the owner's own browser is not counted (open any page once with ?owner=1). */
(function(){
  var URL = "https://script.google.com/macros/s/AKfycbz9fZAyfLdWN4Qxg_8VgqiZadAGl-Q10RMAGdp6qNsrga6I82R3HIhRmXYuMo0bj1U/exec";
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
  function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){}}
  if (/[?&]owner=1\b/.test(location.search)) ls("qe-owner","1");
  if (/[?&]owner=0\b/.test(location.search)) { try{localStorage.removeItem("qe-owner")}catch(e){} }
  var bot = /bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(navigator.userAgent);
  var hit = !bot && !ls("qe-owner") && !ss("qe-counted");
  if (hit) ss("qe-counted","1");
  window.QEVisits = fetch(URL + (hit ? "?hit=1" : "?get=1")).then(function(r){return r.json()}).then(function(v){
    var n = parseInt(v.count,10) || 0; window.QE_VISITS = n;
    document.dispatchEvent(new CustomEvent("qe-visits",{detail:n})); return n;
  }).catch(function(){return 0});
})();
