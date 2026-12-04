/* QHSE Expert — sends exam starts and results to the owner's Google Sheet "QHSE Expert exam results". */
(function(){
  var URL = "https://script.google.com/macros/s/AKfycbz9fZAyfLdWN4Qxg_8VgqiZadAGl-Q10RMAGdp6qNsrga6I82R3HIhRmXYuMo0bj1U/exec";  // Google Apps Script web app URL (set once the deployment is authorised)
  window.QELog = function(event, data){
    try{
      var d = Object.assign({event:event, page:location.pathname, ua:navigator.userAgent.slice(0,120)}, data||{});
      if (URL) fetch(URL, {method:"POST", mode:"no-cors", headers:{"Content-Type":"text/plain;charset=utf-8"}, body:JSON.stringify(d), keepalive:true}).catch(function(){});
      if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({path:"exam-"+event+"-"+(d.code||"").toLowerCase()+(event==="finish"?"-"+(d.result||"").toLowerCase():""), title:"Exam "+event, event:true});
    }catch(e){}
  };
})();
