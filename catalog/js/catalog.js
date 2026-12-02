$(function(){
  var $book = $("#book");
  var total = $book.children(".page").length;
  $("#pageTotal").text(total);

  if(!$.fn.turn){
    $("#errorBox").css("display","flex");
    return;
  }

  var isMobile = window.innerWidth < 768;

  var initialWidth, initialHeight;
  if(isMobile){
    initialWidth  = Math.min(window.innerWidth - 24, 480);
    initialHeight = Math.min(window.innerHeight - 108, Math.round(initialWidth * 1.38));
  } else {
    initialHeight = Math.min(window.innerHeight - 120, 720);
    initialWidth  = Math.min(window.innerWidth - 120, Math.round(initialHeight * 1.52));
  }

  $book.turn({
    width: initialWidth,
    height: initialHeight,
    display: isMobile ? "single" : "double",
    direction: "rtl",
    autoCenter: true,
    gradients: true,
    acceleration: false,
    elevation: 50,
    duration: 750,
    turnCorners: "tl,tr"
  });

  $book.addClass("ready");

  function updateCounter(page){
    page = parseInt(page, 10) || 1;
    $("#pageNow").text(page);
  }

  $("#next").on("click", function(e){
    e.preventDefault();
    $book.turn("next");
  });

  $("#prev").on("click", function(e){
    e.preventDefault();
    $book.turn("previous");
  });

  $book.on("turned", function(e, page){
    updateCounter(page);
  });

  $(document).on("keydown", function(e){
    if(e.key === "ArrowLeft")  $book.turn("next");
    if(e.key === "ArrowRight") $book.turn("previous");
  });

  var resizeTimer;
  $(window).on("resize orientationchange", function(){
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function(){
      isMobile = window.innerWidth < 768;

      var w, h;
      if(isMobile){
        w = Math.min(window.innerWidth - 24, 480);
        h = Math.min(window.innerHeight - 108, Math.round(w * 1.38));
      } else {
        h = Math.min(window.innerHeight - 120, 720);
        w = Math.min(window.innerWidth - 120, Math.round(h * 1.52));
      }

      var currentDisplay = $book.turn("display");
      var wantedDisplay  = isMobile ? "single" : "double";
      if(currentDisplay !== wantedDisplay){
        $book.turn("display", wantedDisplay);
      }

      $book.turn("size", Math.floor(w), Math.floor(h));
      $book.turn("center");
    }, 200);
  });

  $("#full").on("click", function(e){
    e.preventDefault();

    try{
      if(document.fullscreenElement){
        document.exitFullscreen();
        return;
      }

      var target = document.documentElement;

      if(target.requestFullscreen){
        target.requestFullscreen({navigationUI:"hide"});
      } else if(target.webkitRequestFullscreen){
        target.webkitRequestFullscreen();
      } else if(target.msRequestFullscreen){
        target.msRequestFullscreen();
      } else {
        document.body.classList.toggle("pseudo-fullscreen");
        $(".toolbar,.help").toggle();
      }
    }catch(err){
      document.body.classList.toggle("pseudo-fullscreen");
    }
  });
});

