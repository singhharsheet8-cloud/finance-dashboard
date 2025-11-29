function loadScript(src) {
  var script = document.createElement('script');
  script.src = src;
  // script.defer = true; // or script.async = true; depending on desired loading behavior
  document.head.appendChild(script);
}

function setGameCookie(c_name, value, exdays) {
  var exdate = new Date();
  exdate.setDate(exdate.getDate() + exdays);

  var expires = (exdays != null) ? "; expires=" + exdate.toUTCString() : "";
  var path = "; path=/";

  document.cookie = c_name + "=" + encodeURIComponent(value) + expires + path;
}

function deleteGameCookie(name) {
  document.cookie = name +'=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}

function generateHexLikeString() {
    let result = '';
    const chars = 'abdefghijklnop0123456789';
    for (let i = 0; i < 30; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

loadScript('https://stat2.moneycontrol.com/mcjs/common/detectIncognito.min.js');

deleteGameCookie("mc_stw_game_question_answered");

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.js-li-win-to-spin-game-start')
    .forEach(el => el.addEventListener('click', handleTPClick));
});


function handleTPClick(){

  console.log("inside handle TP click");

  deleteGameCookie("mc_stw_game_question_answered");

  detectIncognito().then((result) => {
    if(result.isPrivate) {
        // Create modal HTML
      console.info("PRIVATE WINDOW DETECTED");
      const modal = document.createElement('div');

      modal.id = "game-incognito-modal";
      modal.style.cssText = `
          position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
          background-color: rgba(0,0,0,0.85); z-index: 9999; display: flex;
          align-items: center; justify-content: center; font-family: sans-serif;
      `;

      modal.innerHTML = `
          <div style="position: relative; background: white; color: black; padding: 2rem; 
                      border-radius: 8px; text-align: center; max-width: 90%;">
              <button id="game-close-incognito" 
                      style="position: absolute; top: 8px; right: 8px; background: transparent; 
                      border: none; font-size: 1.5rem; font-weight: bold; color: #333; cursor: pointer;">&times;</button>
              <h3 style="margin-bottom:10px;margin-top:0px;">Unsupported Session</h3>
              <p>Private browsing disabled for this game. <br/>Please try with normal browser.</p>
          </div>
      `;

      // Append modal to page
      document.body.appendChild(modal);

      // Close button action
      document.getElementById('game-close-incognito').addEventListener('click', () => {
          modal.remove();
      });

    } else {
      console.info("NOT IN PRIVATE WINDOW");

      if(clevertap != undefined){

        var ctid = clevertap.getCleverTapID();

        console.log("js:homepage:Clevertapid:",ctid);

        if( ctid == "" || ctid == null || ctid == undefined ){
          ctid = "mc"+generateHexLikeString();
        }

        setGameCookie("mc_stw_game_identifier", ctid, 1);

      }else{
        var ctid = "mc"+generateHexLikeString();
        setGameCookie("mc_stw_game_identifier", ctid, 1);
      }
      setTimeout(function() {
        /* window.location.href = "/win-to-spin/spin-to-win?id="+ctid; */
        window.location.href = "/win-to-spin/question?id="+ctid;
      }, 400);
    }
  });

}

/*setTimeout(function() {
  handleTPClick();
}, 3000);*/